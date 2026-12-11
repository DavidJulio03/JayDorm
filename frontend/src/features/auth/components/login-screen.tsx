'use client';

import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { AuthGate } from './auth-gate';
import { EtownLoginForm } from './etown-login-form';

export function LoginScreen() {
  return (
    <AuthGate mode="guest-only">
      <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mx-auto mb-6 w-full max-w-md">
          <Link
            href="/"
            className="text-ink-muted hover:text-etown-navy focus-visible:outline-jay-sky -ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 [&>svg]:shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to JayDorm
          </Link>
        </div>

        <div className="mx-auto mb-6 max-w-md space-y-2.5 text-center">
          <p className="glass-surface text-jay-sky inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold tracking-wider uppercase">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            Elizabethtown College Blue Jays
          </p>
          <h1 className="font-display text-etown-navy text-3xl font-extrabold tracking-tight">
            Sign in to JayDorm
          </h1>
        </div>

        <EtownLoginForm />
      </main>
    </AuthGate>
  );
}
