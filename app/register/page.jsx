'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, UserPlus } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import { ErrorBanner } from '@/components/ErrorBanner';
import { UTILITY_PROVIDERS } from '@/lib/tariff';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    provider: 'LESCO',
    city: 'Lahore',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed. Please check your details.');
      }
      const target = data.user?.role === 'admin' ? '/admin' : '/dashboard';
      router.push(target);
      router.refresh();
    } catch (err) {
      setError(err.message || 'Unable to create account right now.');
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
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Create your household account
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Start tracking your 200 kWh Protected tariff slab with AI.
            </p>
          </div>

          <ErrorBanner message={error} onDismiss={() => setError('')} />

          <GoogleSignInButton label="Continue with Google" />

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-light-outline-variant" />
            <span className="px-3 bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
              or register with email
            </span>
            <div className="w-full border-t border-light-outline-variant" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="font-label text-label-md text-light-on-surface">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g., Tariq Mahmood"
                className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="font-label text-label-md text-light-on-surface">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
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
                minLength={8}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="At least 8 characters"
                className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="provider" className="font-label text-label-md text-light-on-surface">
                  Utility Provider
                </label>
                <select
                  id="provider"
                  value={form.provider}
                  onChange={(e) => updateField('provider', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                >
                  {UTILITY_PROVIDERS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="city" className="font-label text-label-md text-light-on-surface">
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="Lahore"
                  className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              <span>{loading ? 'Creating account...' : 'Create Account'}</span>
            </button>
          </form>

          <p className="text-center font-body text-body-sm text-light-on-surface-variant pt-2 border-t border-light-outline-variant">
            Already have an account?{' '}
            <Link href="/login" className="font-label text-light-primary hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
