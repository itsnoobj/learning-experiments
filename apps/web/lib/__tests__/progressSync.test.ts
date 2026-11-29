import { beforeEach, describe, expect, it, vi } from 'vitest';

const getSupabase = vi.fn();
vi.mock('@/lib/supabase', () => ({ getSupabase: () => getSupabase() }));
vi.mock('@/shared/lib/logger', () => ({
  logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

import { mergeIds, pullAndMerge, pushProgress, syncProgress } from '../progressSync';
import { logger } from '@/shared/lib/logger';

/** Fake client: select().eq().maybeSingle() resolves `selectResult`; upsert() resolves `upsertResult`. */
function fakeClient(selectResult: unknown, upsertResult: unknown = { error: null }) {
  const upsert = vi.fn().mockResolvedValue(upsertResult);
  const maybeSingle = vi.fn().mockResolvedValue(selectResult);
  const from = vi.fn(() => ({
    select: () => ({ eq: () => ({ maybeSingle }) }),
    upsert,
  }));
  return { client: { from }, from, upsert, maybeSingle };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('mergeIds', () => {
  it('unions with local order first, then new remote ids', () => {
    expect(mergeIds(['3', '1'], ['2', '1', '4'])).toEqual(['3', '1', '2', '4']);
  });
  it('dedupes within a single list', () => {
    expect(mergeIds(['1', '1'], ['2', '2'])).toEqual(['1', '2']);
  });
  it('handles empty inputs', () => {
    expect(mergeIds([], [])).toEqual([]);
    expect(mergeIds([], ['a'])).toEqual(['a']);
  });
});

describe('pullAndMerge', () => {
  it('returns null when supabase is unavailable', async () => {
    getSupabase.mockReturnValue(null);
    expect(await pullAndMerge('u1', ['1'])).toBeNull();
  });

  it('merges remote ids into local', async () => {
    const { client, from } = fakeClient({ data: { completed_chapters: ['2', '1'] }, error: null });
    getSupabase.mockReturnValue(client);
    expect(await pullAndMerge('u1', ['1', '3'])).toEqual(['1', '3', '2']);
    expect(from).toHaveBeenCalledWith('progress');
  });

  it('treats a missing remote row as empty', async () => {
    getSupabase.mockReturnValue(fakeClient({ data: null, error: null }).client);
    expect(await pullAndMerge('u1', ['1'])).toEqual(['1']);
  });

  it('logs and returns null on error so callers never overwrite remote', async () => {
    getSupabase.mockReturnValue(fakeClient({ data: null, error: { message: 'boom' } }).client);
    expect(await pullAndMerge('u1', ['1'])).toBeNull();
    expect(logger.error).toHaveBeenCalled();
  });

  it('swallows thrown errors', async () => {
    const client = {
      from: () => {
        throw new Error('network');
      },
    };
    getSupabase.mockReturnValue(client);
    expect(await pullAndMerge('u1', [])).toBeNull();
    expect(logger.error).toHaveBeenCalled();
  });
});

describe('pushProgress', () => {
  it('upserts the ids for the user', async () => {
    const { client, upsert } = fakeClient(null);
    getSupabase.mockReturnValue(client);
    await pushProgress('u1', ['1', '2']);
    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: 'u1', completed_chapters: ['1', '2'] }),
    );
  });

  it('is a no-op without supabase', async () => {
    getSupabase.mockReturnValue(null);
    await expect(pushProgress('u1', ['1'])).resolves.toBeUndefined();
  });

  it('logs upsert errors without throwing', async () => {
    getSupabase.mockReturnValue(fakeClient(null, { error: { message: 'rls' } }).client);
    await expect(pushProgress('u1', ['1'])).resolves.toBeUndefined();
    expect(logger.error).toHaveBeenCalled();
  });
});

describe('syncProgress', () => {
  it('pulls, merges and writes back the union', async () => {
    const { client, upsert } = fakeClient({ data: { completed_chapters: ['2'] }, error: null });
    getSupabase.mockReturnValue(client);
    expect(await syncProgress('u1', ['1'])).toEqual(['1', '2']);
    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({ completed_chapters: ['1', '2'] }),
    );
  });

  it('does not write when the pull failed', async () => {
    const { client, upsert } = fakeClient({ data: null, error: { message: 'x' } });
    getSupabase.mockReturnValue(client);
    expect(await syncProgress('u1', ['1'])).toBeNull();
    expect(upsert).not.toHaveBeenCalled();
  });
});
