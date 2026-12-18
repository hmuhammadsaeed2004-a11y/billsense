'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Zap,
  Receipt,
  AlertTriangle,
  PiggyBank,
  TrendingUp,
  TrendingDown,
  Upload,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import SlabGauge from '@/components/SlabGauge';
import UsageChart from '@/components/UsageChart';
import AppliancePlanCard from '@/components/AppliancePlanCard';
import StatusBadge from '@/components/StatusBadge';
import BillDetailModal from '@/components/BillDetailModal';
import { DashboardSkeleton } from '@/components/Skeletons';
import { ErrorBanner } from '@/components/ErrorBanner';
import { calculateSlabMetrics, formatPKR, sumApplianceSavings } from '@/lib/tariff';
import { getTranslations } from '@/lib/i18n';

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [lang, setLang] = useState('en');
  const [bills, setBills] = useState([]);
  const [trend, setTrend] = useState([]);
  const [alertCount, setAlertCount] = useState(0);
  const [selectedBillId, setSelectedBillId] = useState('');
  const [modalBill, setModalBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const t = getTranslations(lang);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [meRes, billsRes] = await Promise.all([
        fetch('/api/auth/me', { cache: 'no-store' }),
        fetch('/api/bills?limit=10', { cache: 'no-store' }),
      ]);

      if (!meRes.ok || !billsRes.ok) {
        throw new Error('Could not load your electricity dashboard data.');
      }

      const meData = await meRes.json();
      const billsData = await billsRes.json();

      setUser(meData.user);
      setLang(meData.user?.language || 'en');
      setBills(billsData.bills || []);
      setTrend(billsData.trend || []);
      setAlertCount(billsData.alertCount || 0);

      if (billsData.bills?.length > 0) {
        setSelectedBillId((prev) => prev || billsData.bills[0].id);
      }
    } catch (err) {
      setError(err.message || 'Unable to load dashboard right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  async function handleLanguageSwitch(nextLang) {
    setLang(nextLang);
    try {
      await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: nextLang }),
      });
    } catch {
      // Keep optimistic UI switch even if background save fails
    }
  }

  function handleBillUpdated(updatedBill) {
    setBills((prev) => prev.map((b) => (b.id === updatedBill.id ? updatedBill : b)));
    setModalBill(updatedBill);
  }

  const activeBill = bills.find((b) => b.id === selectedBillId) || bills[0] || null;
  const activeMetrics = activeBill ? calculateSlabMetrics(activeBill.unitsConsumed) : null;
  const activeSavings = activeBill ? sumApplianceSavings(activeBill.appliancePlan || []) : { kwh: 0, rs: 0 };

  const meterSubtitle = user?.meterNumber
    ? `Meter #${user.meterNumber} · ${user.provider} · ${t.dashboard.subtitle}`
    : `${user?.provider || 'LESCO'} · ${t.dashboard.subtitle}`;

  const monthSelector =
    bills.length > 0 ? (
      <div className="relative">
        <label htmlFor="dashboard-month-select" className="sr-only">
          Select billing cycle
        </label>
        <select
          id="dashboard-month-select"
          value={activeBill?.id || ''}
          onChange={(e) => setSelectedBillId(e.target.value)}
          className="appearance-none bg-light-surface-container-lowest border border-light-outline-variant rounded-DEFAULT pl-3.5 pr-9 py-2 font-label text-label-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary cursor-pointer"
        >
          {bills.map((b) => (
            <option key={b.id} value={b.id}>
              {b.billingMonth} ({b.provider})
            </option>
          ))}
        </select>
        <ChevronDown
          className="w-4 h-4 text-light-on-surface-variant pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>
    ) : null;

  return (
    <AppShell
      user={user}
      lang={lang}
      onLanguageChange={handleLanguageSwitch}
      alertCount={alertCount}
      title={t.dashboard.title}
      subtitle={meterSubtitle}
      headerActions={monthSelector}
    >
      <ErrorBanner message={error} onRetry={fetchDashboardData} onDismiss={() => setError('')} />

      {loading ? (
        <DashboardSkeleton />
      ) : !activeBill ? (
        /* Clean Empty State */
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 sm:p-14 shadow-card text-center flex flex-col items-center justify-center gap-4 max-w-2xl mx-auto my-6">
          <div className="w-16 h-16 rounded-xl bg-terracotta-soft text-light-primary flex items-center justify-center">
            <Upload className="w-8 h-8" aria-hidden="true" />
          </div>
          <h2 className="font-headline text-headline-lg text-light-on-surface">
            {t.dashboard.emptyTitle}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md leading-relaxed">
            {t.dashboard.emptyBody}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>{t.dashboard.emptyCta}</span>
            </Link>
            <Link
              href="/settings"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high transition-colors"
            >
              Configure Appliances
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* 1. Top KPI Cards Row (4 cards) */}
          <section
            aria-label="Key Electricity Metrics"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch"
          >
            {/* KPI 1: Current Units Consumed */}
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-md text-light-on-surface-variant">
                  {t.dashboard.kpiUnits}
                </h2>
                <span className="w-9 h-9 rounded-DEFAULT bg-terracotta-soft text-light-primary flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" aria-hidden="true" />
                </span>
              </header>
              <div className="flex flex-col gap-1.5">
                <p className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface tabular-nums leading-none">
                  {activeBill.unitsConsumed} kWh
                </p>
                <div className="flex items-center gap-1.5">
                  {typeof activeBill.historyComparison?.percentChange === 'number' ? (
                    <>
                      {activeBill.historyComparison.percentChange >= 0 ? (
                        <TrendingUp className="w-4 h-4 text-terracotta shrink-0" aria-hidden="true" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                      )}
                      <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {activeBill.historyComparison.percentChange >= 0 ? '+' : ''}
                        {activeBill.historyComparison.percentChange}% {t.dashboard.vsLastMonth}
                      </span>
                    </>
                  ) : (
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {t.dashboard.baselineBill}
                    </span>
                  )}
                </div>
              </div>
            </article>

            {/* KPI 2: Estimated Bill */}
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-md text-light-on-surface-variant">
                  {t.dashboard.kpiBill}
                </h2>
                <span className="w-9 h-9 rounded-DEFAULT bg-light-surface-container text-light-on-surface flex items-center justify-center shrink-0">
                  <Receipt className="w-5 h-5" aria-hidden="true" />
                </span>
              </header>
              <div className="flex flex-col gap-1.5">
                <p className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface tabular-nums leading-none">
                  {formatPKR(activeBill.totalAmount)}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant bg-light-surface-container px-2 py-0.5 rounded-sm">
                    {activeMetrics?.slabLabel}
                  </span>
                </div>
              </div>
            </article>

            {/* KPI 3: Units Left Before Next Slab */}
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-md text-light-on-surface-variant">
                  {t.dashboard.kpiRemaining}
                </h2>
                <span
                  className={`w-9 h-9 rounded-DEFAULT flex items-center justify-center shrink-0 ${
                    activeBill.slabStatus === 'Crossed'
                      ? 'bg-danger-container text-on-danger-container'
                      : activeBill.slabStatus === 'Near Limit'
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-success-container text-on-success-container'
                  }`}
                >
                  {activeBill.slabStatus === 'Safe' ? (
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                  )}
                </span>
              </header>
              <div className="flex flex-col gap-2">
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums leading-tight">
                  {activeBill.slabStatus === 'Crossed'
                    ? `${activeMetrics?.unitsOverLimit} ${t.dashboard.crossedSuffix}`
                    : `${activeBill.unitsRemainingBefore200} ${t.dashboard.remainingSuffix}`}
                </p>
                <div>
                  <StatusBadge status={activeBill.slabStatus} lang={lang} />
                </div>
              </div>
            </article>

            {/* KPI 4: Potential Monthly Savings */}
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-md text-light-on-surface-variant">
                  {t.dashboard.kpiSavings}
                </h2>
                <span className="w-9 h-9 rounded-DEFAULT bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                  <PiggyBank className="w-5 h-5" aria-hidden="true" />
                </span>
              </header>
              <div className="flex flex-col gap-2">
                <p className="font-headline text-display-lg-mobile sm:text-display-lg text-success tabular-nums leading-none">
                  {formatPKR(activeSavings.rs)}
                </p>
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                    <span>{t.dashboard.withAiPlan}</span>
                  </span>
                </div>
              </div>
            </article>
          </section>

          {/* 2. Main Analytics Section (7/12 + 5/12 grid matching Stitch 60/40) */}
          <section
            aria-label="Tariff Slab Analytics and AI Savings Plan"
            className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-stretch"
          >
            {/* Left: Slab Gauge + Recharts 6-Month Chart */}
            <article className="xl:col-span-7 h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col justify-between gap-gutter-xl">
              <header className="flex flex-wrap items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    {t.dashboard.slabCardTitle}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {t.dashboard.slabCardSubtitle}
                  </p>
                </div>
                <span className="font-mono text-mono-sm px-2.5 py-1 rounded-full bg-terracotta-soft text-light-primary tabular-nums">
                  Limit: 200 kWh
                </span>
              </header>

              <SlabGauge unitsConsumed={activeBill.unitsConsumed} lang={lang} />
              <UsageChart data={trend} lang={lang} />
            </article>

            {/* Right: AI Appliance Savings Plan */}
            <div className="xl:col-span-5">
              <AppliancePlanCard bill={activeBill} lang={lang} />
            </div>
          </section>

          {/* 3. Recent Bills Table */}
          <section
            aria-label="Recent Bills and AI Breakdown"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-card overflow-hidden"
          >
            <div className="px-gutter-xl py-gutter-lg border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-0.5">
                <h2 className="font-title text-title-lg text-light-on-surface">
                  {t.dashboard.recentBillsTitle}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t.dashboard.recentBillsSubtitle}
                </p>
              </div>
              <Link
                href="/history"
                className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
              >
                <span>{t.dashboard.viewAllHistory}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th className="py-3 px-gutter-xl font-label text-label-md text-light-on-surface-variant">
                      Month
                    </th>
                    <th className="py-3 px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Provider
                    </th>
                    <th className="py-3 px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Units (kWh)
                    </th>
                    <th className="py-3 px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Slab Status
                    </th>
                    <th className="py-3 px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Total Bill
                    </th>
                    <th className="py-3 px-gutter-xl font-label text-label-md text-light-on-surface-variant text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {bills.slice(0, 5).map((bill) => (
                    <tr
                      key={bill.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="py-3.5 px-gutter-xl font-title text-title-md text-light-on-surface">
                        {bill.billingMonth}
                      </td>
                      <td className="py-3.5 px-gutter-lg font-body text-body-md text-light-on-surface-variant">
                        {bill.provider}
                      </td>
                      <td className="py-3.5 px-gutter-lg font-body text-body-md text-light-on-surface tabular-nums">
                        {bill.unitsConsumed} kWh
                      </td>
                      <td className="py-3.5 px-gutter-lg">
                        <StatusBadge status={bill.slabStatus} lang={lang} />
                      </td>
                      <td className="py-3.5 px-gutter-lg font-title text-title-md text-light-on-surface tabular-nums">
                        {formatPKR(bill.totalAmount)}
                      </td>
                      <td className="py-3.5 px-gutter-xl text-right">
                        <button
                          type="button"
                          onClick={() => setModalBill(bill)}
                          className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change"
                        >
                          {t.dashboard.viewDetails}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <BillDetailModal
        bill={modalBill}
        lang={lang}
        onClose={() => setModalBill(null)}
        onUpdated={handleBillUpdated}
      />
    </AppShell>
  );
}
