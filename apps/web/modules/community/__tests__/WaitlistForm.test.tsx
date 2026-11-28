import { beforeEach, describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { getSupabase } from '@/lib/supabase';
import { WaitlistForm } from '../WaitlistForm';

vi.mock('@/lib/supabase', () => ({ getSupabase: vi.fn() }));

const DISCLAIMER =
  'We only ask for your phone number. It is used only to add you to the Human Dynamics WhatsApp community once about 100 people have joined. We never ask your name, never share it, and never use it for anything else. Want it deleted? Message us and we will remove it.';

function mockRpc(result: { error: unknown } = { error: null }) {
  const rpc = vi.fn().mockResolvedValue(result);
  vi.mocked(getSupabase).mockReturnValue({ rpc } as never);
  return rpc;
}

const phoneInput = () => screen.getByLabelText(/phone number/i);
const consent = () => screen.getByLabelText('I agree to be added to the WhatsApp community.');
const submit = () => fireEvent.click(screen.getByRole('button', { name: /join/i }));
const type = (value: string) => fireEvent.change(phoneInput(), { target: { value } });

describe('WaitlistForm', () => {
  beforeEach(() => vi.mocked(getSupabase).mockReset());

  it('prefills +91 and shows the exact disclaimer', () => {
    mockRpc();
    render(<WaitlistForm />);
    expect(phoneInput()).toHaveValue('+91 ');
    expect(screen.getByText(DISCLAIMER)).toBeInTheDocument();
  });

  it('blocks an invalid number without calling the RPC', () => {
    const rpc = mockRpc();
    render(<WaitlistForm />);
    fireEvent.click(consent());
    submit();
    expect(screen.getByRole('alert')).toHaveTextContent(/valid phone number/i);
    expect(rpc).not.toHaveBeenCalled();
  });

  it('requires consent', () => {
    const rpc = mockRpc();
    render(<WaitlistForm />);
    type('+91 98765 43210');
    submit();
    expect(screen.getByRole('alert')).toHaveTextContent(/agree/i);
    expect(rpc).not.toHaveBeenCalled();
  });

  it('calls join_waitlist with the E.164 number and shows success', async () => {
    const rpc = mockRpc();
    render(<WaitlistForm />);
    type('+91 98765 43210');
    fireEvent.click(consent());
    submit();
    expect(await screen.findByText('You are on the list.')).toBeInTheDocument();
    expect(rpc).toHaveBeenCalledExactlyOnceWith('join_waitlist', { p_phone: '+919876543210' });
  });

  it('shows an error and keeps the form when the RPC fails', async () => {
    mockRpc({ error: { message: 'boom' } });
    render(<WaitlistForm />);
    type('9876543210');
    fireEvent.click(consent());
    submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(/try again/i);
    expect(screen.queryByText('You are on the list.')).not.toBeInTheDocument();
  });

  it('says the waitlist is unavailable when there is no client', async () => {
    vi.mocked(getSupabase).mockReturnValue(null);
    render(<WaitlistForm />);
    type('+91 98765 43210');
    fireEvent.click(consent());
    submit();
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Waitlist is not available right now.'),
    );
  });
});
