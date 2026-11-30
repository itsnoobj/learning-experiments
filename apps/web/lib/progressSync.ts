import { getSupabase } from '@/lib/supabase';
import { logger } from '@/shared/lib/logger';

/** Union of two id lists: `local` order first, then remote ids not seen yet. */
export function mergeIds(local: string[], remote: string[]): string[] {
  return [...new Set([...local, ...remote])];
}

/**
 * Read the user's remote ids and merge them into `local`. Returns `null` when
 * there is no backend or the read failed, so callers know not to write: a
 * write after a failed read would drop remote ids.
 */
export async function pullAndMerge(userId: string, local: string[]): Promise<string[] | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('progress')
      .select('completed_chapters')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return mergeIds(local, data?.completed_chapters ?? []);
  } catch (error) {
    logger.error('progress pull failed', error);
    return null;
  }
}

/** Upsert the user's ids. Errors are logged and swallowed; play never blocks. */
export async function pushProgress(userId: string, ids: string[]): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  try {
    const { error } = await supabase
      .from('progress')
      .upsert({ user_id: userId, completed_chapters: ids, updated_at: new Date().toISOString() });
    if (error) throw error;
  } catch (error) {
    logger.error('progress push failed', error);
  }
}

/**
 * Pull, merge, write back. Pulling before every write keeps the "only add ids"
 * invariant even when another device saved in between. Returns the merged ids,
 * or `null` if the pull failed (nothing written).
 */
export async function syncProgress(userId: string, local: string[]): Promise<string[] | null> {
  const merged = await pullAndMerge(userId, local);
  if (merged) await pushProgress(userId, merged);
  return merged;
}
