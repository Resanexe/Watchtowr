'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, EyeOff, LoaderCircle, LockKeyhole } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (password.length < 8) {
      setError('Use at least 8 characters for your password.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Those passwords do not match.');
      return;
    }

    setIsSaving(true);
    try {
      const { error: updateError } = await createClient().auth.updateUser({ password });
      if (updateError) throw updateError;
      setMessage('Password updated. Taking you to your profile…');
      window.setTimeout(() => router.replace('/profile'), 700);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Could not update your password. Request a new reset link.');
      setIsSaving(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B0D11] px-4 py-10 text-zinc-100">
      <section className="w-full max-w-md rounded-3xl border border-zinc-800 bg-[#11141c] p-7 shadow-2xl shadow-black/30 sm:p-9">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Watchtowr
        </Link>
        <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-300">
          <LockKeyhole className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-bold text-white">Choose a new password</h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">Set a new password for your Watchtowr account.</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <label className="block space-y-2 text-xs font-medium text-zinc-300">
            New password
            <span className="relative block">
              <input required minLength={8} autoComplete="new-password" type={showPassword ? 'text' : 'password'} value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-xl border border-zinc-700 bg-[#0b0d11] px-3.5 py-3 pr-11 text-sm text-white outline-none transition focus:border-rose-500" />
              <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </span>
          </label>
          <label className="block space-y-2 text-xs font-medium text-zinc-300">
            Confirm password
            <input required minLength={8} autoComplete="new-password" type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} className="w-full rounded-xl border border-zinc-700 bg-[#0b0d11] px-3.5 py-3 text-sm text-white outline-none transition focus:border-rose-500" />
          </label>
          {error && <p role="alert" className="rounded-lg bg-rose-950/50 px-3 py-2 text-xs text-rose-200">{error}</p>}
          {message && <p role="status" className="rounded-lg bg-emerald-950/40 px-3 py-2 text-xs text-emerald-200">{message}</p>}
          <button disabled={isSaving} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#BE123C] px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60">
            {isSaving && <LoaderCircle className="h-4 w-4 animate-spin" />}
            Update password
          </button>
        </form>
      </section>
    </main>
  );
}
