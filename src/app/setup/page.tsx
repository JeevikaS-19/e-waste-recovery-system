'use client';

import { useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CheckCircle, Loader2, Leaf, AlertCircle } from 'lucide-react';

const DEMO_USERS = [
  { email: 'arjun@demo.com',  password: 'Demo1234!', name: 'Arjun Mehta',  note: 'Best for checkout demo — overdue Samsung Galaxy M32' },
  { email: 'priya@demo.com',  password: 'Demo1234!', name: 'Priya Sharma', note: 'Mix of all statuses — Amazon + Flipkart' },
  { email: 'meera@demo.com',  password: 'Demo1234!', name: 'Meera Nair',   note: 'Flipkart + Swiggy accounts' },
];

type AccountStatus = 'idle' | 'creating' | 'exists' | 'created' | 'error';

export default function SetupPage() {
  const [statuses, setStatuses] = useState<Record<string, AccountStatus>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [running, setRunning] = useState(false);

  const setStatus = (email: string, status: AccountStatus, error?: string) => {
    setStatuses((s) => ({ ...s, [email]: status }));
    if (error) setErrors((e) => ({ ...e, [email]: error }));
  };

  const createAll = async () => {
    setRunning(true);
    const supabase = createClient();

    for (const user of DEMO_USERS) {
      setStatus(user.email, 'creating');

      // Try to sign up the user
      const { error: signUpError } = await supabase.auth.signUp({
        email: user.email,
        password: user.password,
        options: { data: { full_name: user.name } },
      });

      if (signUpError) {
        if (signUpError.message.toLowerCase().includes('already registered') ||
            signUpError.message.toLowerCase().includes('already been registered') ||
            signUpError.message.toLowerCase().includes('user already exists')) {
          setStatus(user.email, 'exists');
        } else {
          setStatus(user.email, 'error', signUpError.message);
        }
      } else {
        setStatus(user.email, 'created');
      }

      // Small delay between requests
      await new Promise((r) => setTimeout(r, 800));
    }

    // Sign out after creating (we signed in as the last created user)
    await supabase.auth.signOut();
    setRunning(false);
  };

  const allDone = DEMO_USERS.every(
    (u) => statuses[u.email] === 'created' || statuses[u.email] === 'exists',
  );

  const statusIcon = (email: string) => {
    const s = statuses[email];
    if (s === 'creating') return <Loader2 className="w-4 h-4 text-white/50 animate-spin" />;
    if (s === 'created')  return <CheckCircle className="w-4 h-4 text-eco-light" />;
    if (s === 'exists')   return <CheckCircle className="w-4 h-4 text-blue-400" />;
    if (s === 'error')    return <AlertCircle className="w-4 h-4 text-red-400" />;
    return <div className="w-4 h-4 rounded-full border border-white/20" />;
  };

  const statusLabel = (email: string) => {
    const s = statuses[email];
    if (s === 'creating') return <span className="text-white/40">Creating…</span>;
    if (s === 'created')  return <span className="text-eco-light">Created ✓</span>;
    if (s === 'exists')   return <span className="text-blue-400">Already exists ✓</span>;
    if (s === 'error')    return <span className="text-red-400">{errors[email]}</span>;
    return <span className="text-white/30">Waiting</span>;
  };

  return (
    <main className="min-h-screen bg-[#060f07] pt-24 pb-16 flex items-center justify-center px-6">
      <div className="glass rounded-3xl p-8 w-full max-w-lg flex flex-col gap-7">
        {/* Header */}
        <div className="text-center flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-eco/20 border border-eco/30 flex items-center justify-center">
            <Leaf className="w-7 h-7 text-eco-light" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-white">EcoLoop Demo Setup</h1>
          <p className="text-white/50 text-sm leading-relaxed max-w-sm">
            Creates the 3 demo accounts in Supabase Auth so you can sign in immediately.
            Safe to run multiple times — won&apos;t duplicate existing accounts.
          </p>
        </div>

        {/* Account list */}
        <div className="flex flex-col gap-3">
          {DEMO_USERS.map((user) => (
            <div key={user.email} className="glass rounded-xl p-4 flex items-center gap-4">
              <div className="shrink-0">{statusIcon(user.email)}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{user.name}</p>
                <p className="text-xs font-mono text-eco-light/80">{user.email}</p>
                <p className="text-[11px] text-white/35 mt-0.5">{user.note}</p>
              </div>
              <div className="text-xs shrink-0">{statusLabel(user.email)}</div>
            </div>
          ))}
        </div>

        {/* Password note */}
        <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-center">
          <p className="text-xs text-white/40">
            All accounts use password: <span className="font-mono text-eco-light font-semibold">Demo1234!</span>
          </p>
        </div>

        {/* CTA */}
        {!allDone ? (
          <button
            onClick={createAll}
            disabled={running}
            className={cn(
              buttonVariants({ size: 'lg' }),
              'bg-eco hover:bg-eco-light text-white font-bold w-full disabled:opacity-50',
            )}
          >
            {running ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating accounts…</>
            ) : (
              'Create Demo Accounts'
            )}
          </button>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="bg-eco/15 border border-eco/30 rounded-xl p-4 text-center">
              <p className="text-eco-light font-semibold text-sm">✅ All accounts ready!</p>
              <p className="text-white/45 text-xs mt-1">You can now sign in on the Dashboard.</p>
            </div>
            <a
              href="/dashboard"
              className={cn(buttonVariants({ size: 'lg' }), 'bg-eco hover:bg-eco-light text-white font-bold w-full text-center')}
            >
              Go to Dashboard →
            </a>
            <a
              href="/checkout"
              className={cn(buttonVariants({ size: 'lg', variant: 'outline' }), 'border-white/20 text-white/70 hover:text-white hover:bg-white/8 w-full text-center')}
            >
              Or try the Checkout Demo →
            </a>
          </div>
        )}

        {/* Note about email confirmation */}
        <p className="text-center text-[11px] text-white/25 leading-relaxed">
          If Supabase email confirmation is enabled, go to{' '}
          <span className="text-white/40">Authentication → Users</span> in Supabase dashboard
          and manually confirm each user, or disable &quot;Email Confirm&quot; in Auth settings.
        </p>
      </div>
    </main>
  );
}
