'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, EyeOff, LoaderCircle, Mail, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

type AuthMode = 'sign-in' | 'sign-up' | 'reset';

function getCallbackUrl(next: string): string {
  const callback = new URL('/auth/callback', window.location.origin);
  callback.searchParams.set('next', next);
  return callback.toString();
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let active = true;
    let authErrorTimer: number | undefined;
    if (params.has('auth_error')) {
      authErrorTimer = window.setTimeout(() => {
        if (active) setError('That link could not be verified or has expired. Try signing in or request a fresh email.');
      }, 0);
    }

    Promise.resolve().then(() => createClient().auth.getUser()).then(({ data }: { data: { user: User | null } }) => {
        if (active && data.user) router.replace('/profile');
      }).catch(() => {
        if (active) setError('Could not reach the account service. Check the Supabase settings or your connection.');
      });
    return () => {
      active = false;
      if (authErrorTimer !== undefined) window.clearTimeout(authErrorTimer);
    };
  }, [router]);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError('');
    setMessage('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim().replace(/^@+/, '').replace(/\s+/g, '_').toLowerCase();

    if (mode === 'sign-up' && !/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
      setError('Username must be 3–24 characters using letters, numbers, or underscores.');
      return;
    }
    if (mode !== 'reset' && password.length < 8) {
      setError('Use a password with at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();

      if (mode === 'sign-up') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: getCallbackUrl('/profile'),
            data: { username: cleanUsername, display_name: displayName.trim() || cleanUsername },
          },
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          setMessage('Your account is ready. Opening your profile…');
          router.replace('/profile');
        } else {
          setMessage('Check your inbox for the confirmation link. You can sign in after confirming your email.');
        }
      } else if (mode === 'reset') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: getCallbackUrl('/auth/update-password'),
        });
        if (resetError) throw resetError;
        setMessage('If an account exists for that email, a password reset link is on its way.');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (signInError) throw signInError;
        router.replace('/profile');
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const heading = mode === 'sign-up' ? 'Create your account' : mode === 'reset' ? 'Reset your password' : 'Welcome back';
  const description = mode === 'sign-up'
    ? 'Save your Watchtowr profile and get ready to carry your collection across devices.'
    : mode === 'reset'
      ? 'We’ll email you a secure link to choose a new password.'
      : 'Sign in to your Watchtowr account. You can still browse as a guest.';

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B0D11] px-4 py-10 text-zinc-100">
      <section className="w-full max-w-md rounded-3xl border border-zinc-800 bg-[#11141c] p-7 shadow-2xl shadow-black/30 sm:p-9">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Watchtowr
        </Link>
        <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-300">
          {mode === 'reset' ? <Mail className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
        </div>
        <h1 className="text-2xl font-bold text-white">{heading}</h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">{description}</p>

        <div className="mt-6 grid grid-cols-2 rounded-xl border border-zinc-800 bg-[#0b0d11] p-1 text-xs font-semibold">
          <button type="button" onClick={() => switchMode('sign-in')} className={`rounded-lg px-3 py-2.5 transition ${mode === 'sign-in' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>Sign in</button>
          <button type="button" onClick={() => switchMode('sign-up')} className={`rounded-lg px-3 py-2.5 transition ${mode === 'sign-up' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>Create account</button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'sign-up' && (
            <>
              <label className="block space-y-2 text-xs font-medium text-zinc-300">
                Display name <span className="font-normal text-zinc-600">(optional)</span>
                <input autoComplete="name" maxLength={40} value={displayName} onChange={event => setDisplayName(event.target.value)} className="w-full rounded-xl border border-zinc-700 bg-[#0b0d11] px-3.5 py-3 text-sm text-white outline-none transition focus:border-rose-500" />
              </label>
              <label className="block space-y-2 text-xs font-medium text-zinc-300">
                Username
                <input required autoComplete="username" minLength={3} maxLength={24} value={username} onChange={event => setUsername(event.target.value)} placeholder="letters, numbers, underscores" className="w-full rounded-xl border border-zinc-700 bg-[#0b0d11] px-3.5 py-3 text-sm text-white outline-none transition focus:border-rose-500" />
              </label>
            </>
          )}
          <label className="block space-y-2 text-xs font-medium text-zinc-300">
            Email
            <input required autoComplete="email" type="email" value={email} onChange={event => setEmail(event.target.value)} className="w-full rounded-xl border border-zinc-700 bg-[#0b0d11] px-3.5 py-3 text-sm text-white outline-none transition focus:border-rose-500" />
          </label>
          {mode !== 'reset' && (
            <label className="block space-y-2 text-xs font-medium text-zinc-300">
              Password
              <span className="relative block">
                <input required minLength={8} autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} type={showPassword ? 'text' : 'password'} value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-xl border border-zinc-700 bg-[#0b0d11] px-3.5 py-3 pr-11 text-sm text-white outline-none transition focus:border-rose-500" />
                <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>
          )}
          {mode === 'sign-in' && <button type="button" onClick={() => switchMode('reset')} className="text-xs font-semibold text-rose-300 hover:text-rose-200">Forgot password?</button>}
          {error && <p role="alert" className="rounded-lg bg-rose-950/50 px-3 py-2 text-xs text-rose-200">{error}</p>}
          {message && <p role="status" className="rounded-lg bg-emerald-950/40 px-3 py-2 text-xs leading-relaxed text-emerald-200">{message}</p>}
          <button disabled={isSubmitting} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#BE123C] px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60">
            {isSubmitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {mode === 'sign-up' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in'}
          </button>
          {mode === 'reset' && <button type="button" onClick={() => switchMode('sign-in')} className="w-full text-xs font-semibold text-zinc-400 hover:text-white">Back to sign in</button>}
        </form>

        <div className="mt-6 rounded-xl border border-zinc-800/80 bg-[#0c0f15] p-3.5 text-[11px] leading-relaxed text-zinc-500">
          Guest browsing remains available. Your existing local activity is not changed by signing in; moving it into your account will be a separate, explicit step.
        </div>
      </section>
    </main>
  );
}
