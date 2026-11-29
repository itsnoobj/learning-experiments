import { beforeEach, describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { getSupabase } from '@/lib/supabase';
import { LeaveWaitlistForm } from '../LeaveWaitlistForm';

vi.mock('@/lib/supabase', () => ({ getSupabase: vi.fn() }));

function mockRpc(result: { error: unknown } = { error: null }) {
  const rpc = vi.fn().mockResolvedValue(result);
  vi.mocked(getSupabase).mockReturnValue({ rpc } as never);
  return rpc;
}

const type = (value: string) =>
  fireEvent.change(screen.getByLabelText(/phone number to remove/i), { target: { value } });
const submit = () => fireEvent.click(screen.getByRole('button', { name: /remove my number/i }));

describe('LeaveWaitlistForm', () => {
  beforeEach(() => vi.mocked(getSupabase).mockReset());

  it('calls leave_waitlist with the E.164 number and confirms without revealing membership', async () => {
    const rpc = mockRpc();
    render(<LeaveWaitlistForm />);
    type('415 555 0132');
    submit();
    expect(await screen.findByRole('status')).toHaveTextContent(
      'If that number was on the list, it has been removed.',
    );
    expect(rpc).toHaveBeenCalledExactlyOnceWith('leave_waitlist', { p_phone: '+14155550132' });
  });

  it('blocks an invalid number without calling the RPC', () => {
    const rpc = mockRpc();
    render(<LeaveWaitlistForm />);
    type('12');
    submit();
    expect(screen.getByRole('alert')).toHaveTextContent(/valid phone number/i);
    expect(rpc).not.toHaveBeenCalled();
  });

  it('shows an error and keeps the form when the RPC fails', async () => {
    mockRpc({ error: { message: 'boom' } });
    render(<LeaveWaitlistForm />);
    type('415 555 0132');
    submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(/try again/i);
  });

  it('says removal is unavailable when there is no client', async () => {
    vi.mocked(getSupabase).mockReturnValue(null);
    render(<LeaveWaitlistForm />);
    type('415 555 0132');
    submit();
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Removal is not available right now.'),
    );
  });
});
