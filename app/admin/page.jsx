'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  ReceiptText,
  ShieldCheck,
  AlertTriangle,
  Search,
  Trash2,
  RefreshCw,
  Loader2,
  UserCog,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import StatusBadge from '@/components/StatusBadge';
import { DashboardSkeleton, TableSkeleton } from '@/components/Skeletons';
import { ErrorBanner, SuccessBanner } from '@/components/ErrorBanner';
import { formatPKR } from '@/lib/tariff';

export default function AdminPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(null);
  const [lang, setLang] = useState('en');

  const [stats, setStats] = useState(null);
  const [recentBills, setRecentBills] = useState([]);
  const [users, setUsers] = useState([]);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [actionUserId, setActionUserId] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loadAdminOverview = useCallback(async () => {
    setLoadingStats(true);
    setError('');
    try {
      const [meRes, statsRes] = await Promise.all([
        fetch('/api/auth/me', { cache: 'no-store' }),
        fetch('/api/admin/stats', { cache: 'no-store' }),
      ]);

      if (statsRes.status === 401) {
        router.replace('/login?next=/admin');
        return;
      }
      if (statsRes.status === 403) {
        router.replace('/dashboard');
        return;
      }
      if (!meRes.ok || !statsRes.ok) {
        throw new Error('Unable to load admin overview.');
      }

      const meData = await meRes.json();
      const statsData = await statsRes.json();

      if (meData.user?.role !== 'admin') {
        router.replace('/dashboard');
        return;
      }

      setCurrentUser(meData.user);
      setLang(meData.user?.language || 'en');
      setStats(statsData.stats);
      setRecentBills(statsData.recentBills || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin statistics.');
    } finally {
      setLoadingStats(false);
    }
  }, [router]);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('q', debouncedSearch);
      if (roleFilter) params.set('role', roleFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`, { cache: 'no-store' });
      if (res.status === 403) {
        router.replace('/dashboard');
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to load users.');
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch users.');
    } finally {
      setLoadingUsers(false);
    }
  }, [debouncedSearch, roleFilter, router]);

  useEffect(() => {
    loadAdminOverview();
  }, [loadAdminOverview]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleLanguageSwitch(nextLang) {
    setLang(nextLang);
    try {
      await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: nextLang }),
      });
    } catch {
      // Non-blocking
    }
  }

  async function handleToggleRole(targetUser) {
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    setActionUserId(targetUser.id);
    setError('');
    setSuccessMsg('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: targetUser.id, role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to update user role.');

      setSuccessMsg(`Updated ${targetUser.name} to ${nextRole.toUpperCase()}.`);
      await Promise.all([loadUsers(), loadAdminOverview()]);
    } catch (err) {
      setError(err.message || 'Could not update role.');
    } finally {
      setActionUserId(null);
    }
  }

  async function handleDeleteUser(targetUser) {
    const confirmed = window.confirm(
      `Delete user "${targetUser.name}" (${targetUser.email}) and all ${targetUser.billsCount} of their analyzed bills? This cannot be undone.`
    );
    if (!confirmed) return;

    setActionUserId(targetUser.id);
    setError('');
    setSuccessMsg('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: targetUser.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to delete user.');

      setSuccessMsg(`Deleted user ${targetUser.email}.`);
      await Promise.all([loadUsers(), loadAdminOverview()]);
    } catch (err) {
      setError(err.message || 'Could not delete user.');
    } finally {
      setActionUserId(null);
    }
  }

  const totalBills = stats?.totalBills || 0;
  const protectedPct = totalBills > 0 ? Math.round(((stats?.protectedCount || 0) / totalBills) * 100) : 0;
  const unprotectedPct = totalBills > 0 ? Math.round(((stats?.unprotectedCount || 0) / totalBills) * 100) : 0;
  const safePct = totalBills > 0 ? Math.round(((stats?.slabBreakdown?.Safe || 0) / totalBills) * 100) : 0;
  const nearPct =
    totalBills > 0 ? Math.round(((stats?.slabBreakdown?.['Near Limit'] || 0) / totalBills) * 100) : 0;

  return (
    <AppShell
      user={currentUser}
      lang={lang}
      onLanguageChange={handleLanguageSwitch}
      title="Admin Panel"
      subtitle="Platform analytics, user role management, and recent analyzed bills"
      headerActions={
        <button
          type="button"
          onClick={() => {
            loadAdminOverview();
            loadUsers();
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Refresh</span>
        </button>
      }
    >
      <ErrorBanner
        message={error}
        onRetry={() => {
          loadAdminOverview();
          loadUsers();
        }}
        onDismiss={() => setError('')}
      />
      <SuccessBanner message={successMsg} onDismiss={() => setSuccessMsg('')} />

      {loadingStats && !stats ? (
        <DashboardSkeleton />
      ) : (
        <>
          {/* 1. Admin KPI Summary Cards (4 cards) */}
          <section
            aria-label="Platform Overview Metrics"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch"
          >
            {/* Total Users */}
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface-variant">
                  Total Users
                </h2>
                <span className="w-9 h-9 rounded-DEFAULT bg-terracotta-soft text-light-primary flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" aria-hidden="true" />
                </span>
              </header>
              <div className="flex flex-col gap-1">
                <p className="font-headline text-display-lg text-light-on-surface tabular-nums leading-none">
                  {stats?.totalUsers ?? 0}
                </p>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {stats?.adminCount ?? 0} admins · {stats?.googleUsersCount ?? 0} Google OAuth
                </span>
              </div>
            </article>

            {/* Total Analyzed Bills */}
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface-variant">
                  Total Analyzed Bills
                </h2>
                <span className="w-9 h-9 rounded-DEFAULT bg-light-surface-container text-light-on-surface flex items-center justify-center shrink-0">
                  <ReceiptText className="w-5 h-5" aria-hidden="true" />
                </span>
              </header>
              <div className="flex flex-col gap-1">
                <p className="font-headline text-display-lg text-light-on-surface tabular-nums leading-none">
                  {totalBills}
                </p>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Verified Gemini AI analyses stored
                </span>
              </div>
            </article>

            {/* Protected Slab Bills (<= 200 kWh) */}
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface-variant">
                  Protected Slab (≤200 kWh)
                </h2>
                <span className="w-9 h-9 rounded-DEFAULT bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </span>
              </header>
              <div className="flex flex-col gap-1.5">
                <p className="font-headline text-display-lg text-success tabular-nums leading-none">
                  {stats?.protectedCount ?? 0}
                </p>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {protectedPct}% of bills ({stats?.slabBreakdown?.Safe ?? 0} Safe,{' '}
                  {stats?.slabBreakdown?.['Near Limit'] ?? 0} Near Limit)
                </span>
              </div>
            </article>

            {/* Unprotected / Crossed (> 200 kWh) */}
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface-variant">
                  Unprotected (&gt;200 kWh)
                </h2>
                <span className="w-9 h-9 rounded-DEFAULT bg-danger-container text-on-danger-container flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </span>
              </header>
              <div className="flex flex-col gap-1.5">
                <p className="font-headline text-display-lg text-danger tabular-nums leading-none">
                  {stats?.unprotectedCount ?? 0}
                </p>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {unprotectedPct}% crossed 200 kWh cap
                </span>
              </div>
            </article>
          </section>

          {/* 2. Platform Slab Split Bar */}
          {totalBills > 0 && (
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface">
                  Protected vs Unprotected Tariff Distribution
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-body-sm text-light-on-surface-variant tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-success" />
                    Safe ({safePct}%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-terracotta" />
                    Near Limit ({nearPct}%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-danger" />
                    Crossed ({unprotectedPct}%)
                  </span>
                </div>
              </div>
              <div className="w-full h-3 rounded-full bg-light-surface-container-highest overflow-hidden flex">
                <div className="bg-success h-full" style={{ width: `${safePct}%` }} />
                <div className="bg-terracotta h-full" style={{ width: `${nearPct}%` }} />
                <div className="bg-danger h-full" style={{ width: `${unprotectedPct}%` }} />
              </div>
            </section>
          )}

          {/* 3. User Management Table */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-card overflow-hidden">
            <div className="px-gutter-xl py-gutter-lg border-b border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface">User Management</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Search households, promote or demote roles, and remove accounts
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, email, city..."
                    className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
                <select
                  aria-label="Filter users by role"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-3 py-2 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                >
                  <option value="">All Roles</option>
                  <option value="admin">Admins</option>
                  <option value="user">Users</option>
                </select>
              </div>
            </div>

            {loadingUsers ? (
              <TableSkeleton rows={4} />
            ) : users.length === 0 ? (
              <div className="p-10 text-center text-light-on-surface-variant font-body text-body-md">
                No matching users found.
              </div>
            ) : (
              <>
                {/* Desktop Users Table */}
                <div className="hidden md:block w-full overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                        <th className="py-3 px-gutter-xl font-label text-label-md text-light-on-surface-variant">
                          User
                        </th>
                        <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                          Auth
                        </th>
                        <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                          Provider &amp; City
                        </th>
                        <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                          Bills
                        </th>
                        <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                          Role
                        </th>
                        <th className="py-3 px-gutter-xl font-label text-label-md text-light-on-surface-variant text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {users.map((u) => {
                        const isSelf = currentUser?.id === u.id;
                        const locked = isSelf || u.isPrimaryAdmin;
                        const busy = actionUserId === u.id;

                        return (
                          <tr
                            key={u.id}
                            className="hover:bg-light-surface-container-low transition-colors"
                          >
                            <td className="py-3.5 px-gutter-xl">
                              <div className="flex flex-col">
                                <span className="font-title text-title-md text-light-on-surface flex items-center gap-2">
                                  <span>{u.name}</span>
                                  {isSelf && (
                                    <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-[11px]">
                                      You
                                    </span>
                                  )}
                                </span>
                                <span className="font-body text-body-sm text-light-on-surface-variant">
                                  {u.email}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-light-surface-container font-mono text-mono-sm text-light-on-surface-variant">
                                {u.authMethod}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface-variant">
                              {[u.provider, u.city].filter(Boolean).join(' · ') || '—'}
                            </td>
                            <td className="py-3.5 px-4 font-title text-title-md text-light-on-surface tabular-nums">
                              {u.billsCount}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm ${
                                  u.role === 'admin'
                                    ? 'bg-terracotta-soft text-light-primary'
                                    : 'bg-light-surface-container text-light-on-surface-variant'
                                }`}
                              >
                                {u.role === 'admin' ? 'Admin' : 'User'}
                              </span>
                            </td>
                            <td className="py-3.5 px-gutter-xl text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={busy || locked}
                                  onClick={() => handleToggleRole(u)}
                                  title={
                                    locked
                                      ? 'Cannot change role for your own account or primary ADMIN_EMAIL'
                                      : u.role === 'admin'
                                        ? 'Demote to User'
                                        : 'Promote to Admin'
                                  }
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container disabled:opacity-45 disabled:cursor-not-allowed"
                                >
                                  {busy ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <UserCog className="w-3.5 h-3.5" />
                                  )}
                                  <span>{u.role === 'admin' ? 'Set User' : 'Make Admin'}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={busy || locked}
                                  onClick={() => handleDeleteUser(u)}
                                  title={
                                    locked
                                      ? 'Cannot delete your own account or primary ADMIN_EMAIL'
                                      : 'Delete user and their bills'
                                  }
                                  aria-label={`Delete ${u.name}`}
                                  className="p-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-danger hover:border-danger/40 disabled:opacity-45 disabled:cursor-not-allowed"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile User Cards (360px friendly) */}
                <div className="md:hidden divide-y divide-light-outline-variant">
                  {users.map((u) => {
                    const isSelf = currentUser?.id === u.id;
                    const locked = isSelf || u.isPrimaryAdmin;
                    const busy = actionUserId === u.id;
                    return (
                      <div key={u.id} className="p-4 flex flex-col gap-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-title text-title-md text-light-on-surface truncate">
                              {u.name} {isSelf ? '(You)' : ''}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                              {u.email}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${
                              u.role === 'admin'
                                ? 'bg-terracotta-soft text-light-primary'
                                : 'bg-light-surface-container text-light-on-surface-variant'
                            }`}
                          >
                            {u.role === 'admin' ? 'Admin' : 'User'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant">
                          <span>
                            {u.authMethod} · {u.provider}
                          </span>
                          <span className="tabular-nums font-medium">{u.billsCount} bills</span>
                        </div>
                        {!locked && (
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleToggleRole(u)}
                              className="flex-1 py-1.5 px-3 rounded-DEFAULT border border-light-outline-variant font-label text-label-sm"
                            >
                              {u.role === 'admin' ? 'Set User' : 'Make Admin'}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteUser(u)}
                              aria-label={`Delete ${u.name}`}
                              className="p-1.5 rounded-DEFAULT border border-light-outline-variant text-danger"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          {/* 4. Recent Analyzed Bills Table (Platform-Wide) */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-card overflow-hidden">
            <div className="px-gutter-xl py-gutter-lg border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  Recent Analyzed Bills
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Latest utility bills analyzed across all BillSense households
                </p>
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                Showing latest {recentBills.length} records
              </span>
            </div>

            {recentBills.length === 0 ? (
              <div className="p-10 text-center text-light-on-surface-variant font-body text-body-md">
                No bills have been analyzed yet.
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                      <th className="py-3 px-gutter-xl font-label text-label-md text-light-on-surface-variant">
                        Household User
                      </th>
                      <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                        Month
                      </th>
                      <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                        Provider
                      </th>
                      <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                        Units
                      </th>
                      <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                        Slab Status
                      </th>
                      <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                        Total Bill
                      </th>
                      <th className="py-3 px-gutter-xl font-label text-label-md text-light-on-surface-variant text-right">
                        Analyzed
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {recentBills.map((bill) => (
                      <tr
                        key={bill.id}
                        className="hover:bg-light-surface-container-low transition-colors"
                      >
                        <td className="py-3.5 px-gutter-xl">
                          <div className="flex flex-col">
                            <span className="font-title text-title-md text-light-on-surface">
                              {bill.user?.name || 'Unknown'}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                              {bill.user?.email || '—'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface whitespace-nowrap">
                          {bill.billingMonth}
                        </td>
                        <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                          {bill.provider}
                        </td>
                        <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface tabular-nums whitespace-nowrap">
                          {bill.unitsConsumed} kWh
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusBadge status={bill.slabStatus} lang={lang} />
                        </td>
                        <td className="py-3.5 px-4 font-title text-title-md text-light-on-surface tabular-nums whitespace-nowrap">
                          {formatPKR(bill.totalAmount)}
                        </td>
                        <td className="py-3.5 px-gutter-xl text-right font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                          {bill.createdAt
                            ? new Date(bill.createdAt).toLocaleDateString('en-PK', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </AppShell>
  );
}
