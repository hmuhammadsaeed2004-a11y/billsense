'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, LogIn } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import { ErrorBanner } from '@/components/ErrorBanner';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed. Please check your credentials.');
      }
      const safeTarget = nextPath.startsWith('/') ? nextPath : '/dashboard';
      router.push(safeTarget);
      router.refresh();
    } catch (err) {
      setError(err.message || 'Unable to log in right now.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-light-surface flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex justify-center">
          <BrandLogo href="/" subtitle="AI Electricity & Tariff Analyzer" size="lg" />
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 sm:p-8 shadow-card flex flex-col gap-5">
          <div className="space-y-1 text-center">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Welcome back</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Sign in to monitor your 200-unit slab and AI savings plan.
            </p>
          </div>

          <ErrorBanner message={error} onDismiss={() => setError('')} />

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="font-label text-label-md text-light-on-surface">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="font-label text-label-md text-light-on-surface">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <p className="text-center font-body text-body-sm text-light-on-surface-variant pt-2 border-t border-light-outline-variant">
            New to BillSense?{' '}
            <Link href="/register" className="font-label text-light-primary hover:underline">
              Create a free household account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-light-surface" />}>
      <LoginForm />
    </Suspense>
  );
}
