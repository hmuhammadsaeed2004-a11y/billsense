'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Search,
  Trash2,
  Eye,
  Pencil,
  ChevronLeft,
  ChevronRight,
  Upload,
  Check,
  X,
  Loader2,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import StatusBadge from '@/components/StatusBadge';
import BillDetailModal from '@/components/BillDetailModal';
import { TableSkeleton } from '@/components/Skeletons';
import { ErrorBanner, SuccessBanner } from '@/components/ErrorBanner';
import { formatPKR } from '@/lib/tariff';
import { getTranslations } from '@/lib/i18n';

export default function HistoryPage() {
  const [user, setUser] = useState(null);
  const [lang, setLang] = useState('en');
  const [bills, setBills] = useState([]);
  const [providers, setProviders] = useState([]);
  const [alertCount, setAlertCount] = useState(0);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [slabFilter, setSlabFilter] = useState('');
  const [providerFilter, setProviderFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 8, totalCount: 0, totalPages: 1 });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [modalBill, setModalBill] = useState(null);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const t = getTranslations(lang);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          setLang(data.user?.language || 'en');
        }
      } catch {
        // Non-blocking
      }
    }
    loadUser();
  }, []);

  const fetchBills = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '8',
      });
      if (debouncedSearch) params.set('q', debouncedSearch);
      if (slabFilter) params.set('slabStatus', slabFilter);
      if (providerFilter && providerFilter !== 'All') params.set('provider', providerFilter);

      const res = await fetch(`/api/bills?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not load bill history.');
      }

      setBills(data.bills || []);
      setPagination(data.pagination || { page: 1, limit: 8, totalCount: 0, totalPages: 1 });
      setAlertCount(data.alertCount || 0);
      setProviders(data.providers || []);
    } catch (err) {
      setError(err.message || 'Unable to load bills right now.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, slabFilter, providerFilter]);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  async function handleLanguageChange(nextLang) {
    setLang(nextLang);
    try {
      await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: nextLang }),
      });
    } catch {
      // Ignore
    }
  }

  async function handleSaveInlineNote(billId) {
    setSavingNote(true);
    setError('');
    try {
      const res = await fetch(`/api/bills/${billId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: editingNoteText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save note.');

      setBills((prev) => prev.map((b) => (b.id === billId ? data.bill : b)));
      setEditingNoteId(null);
      setSuccessMsg('Bill notes updated.');
    } catch (err) {
      setError(err.message || 'Could not update notes.');
    } finally {
      setSavingNote(false);
    }
  }

  async function handleDelete(bill) {
    const confirmed = window.confirm(
      `Delete ${bill.billingMonth} (${bill.provider}, ${bill.unitsConsumed} kWh)? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(bill.id);
    setError('');
    try {
      const res = await fetch(`/api/bills/${bill.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete bill.');

      setSuccessMsg(`Deleted ${bill.billingMonth} bill.`);
      fetchBills();
    } catch (err) {
      setError(err.message || 'Could not delete bill.');
    } finally {
      setDeletingId(null);
    }
  }

  function handleModalUpdate(updatedBill) {
    setBills((prev) => prev.map((b) => (b.id === updatedBill.id ? updatedBill : b)));
    setModalBill(updatedBill);
  }

  return (
    <AppShell
      user={user}
      lang={lang}
      onLanguageChange={handleLanguageChange}
      alertCount={alertCount}
      title={t.history.title}
      subtitle={t.history.subtitle}
    >
      <ErrorBanner message={error} onRetry={fetchBills} onDismiss={() => setError('')} />
      <SuccessBanner message={successMsg} onDismiss={() => setSuccessMsg('')} />

      {/* Search & Filter Toolbar */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 shadow-card flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.history.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          <select
            aria-label="Filter by slab status"
            value={slabFilter}
            onChange={(e) => {
              setSlabFilter(e.target.value);
              setPage(1);
            }}
            className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
          >
            <option value="">{t.history.allSlabs}</option>
            <option value="Safe">Safe (&lt;170 kWh)</option>
            <option value="Near Limit">Near Limit (170–200)</option>
            <option value="Crossed">Crossed (&gt;200 kWh)</option>
          </select>

          <select
            aria-label="Filter by utility provider"
            value={providerFilter}
            onChange={(e) => {
              setProviderFilter(e.target.value);
              setPage(1);
            }}
            className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
          >
            <option value="All">{t.history.allProviders}</option>
            {providers.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Records List */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : bills.length === 0 ? (
          <div className="p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-3">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {t.history.emptyTitle}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              {t.history.emptyBody}
            </p>
            <Link
              href="/upload"
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Upload New Bill</span>
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th className="py-3 px-5 font-label text-label-md text-light-on-surface-variant">
                      Month
                    </th>
                    <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                      Provider
                    </th>
                    <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                      Units
                    </th>
                    <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                      Slab
                    </th>
                    <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                      Total Bill
                    </th>
                    <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                      Notes
                    </th>
                    <th className="py-3 px-5 font-label text-label-md text-light-on-surface-variant text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {bills.map((bill) => (
                    <tr
                      key={bill.id}
                      className="hover:bg-light-surface-container-low transition-colors"
                    >
                      <td className="py-3.5 px-5 font-title text-title-md text-light-on-surface whitespace-nowrap">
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
                      <td className="py-3.5 px-4 max-w-[220px]">
                        {editingNoteId === bill.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editingNoteText}
                              onChange={(e) => setEditingNoteText(e.target.value)}
                              className="w-full px-2.5 py-1 rounded-sm border border-light-outline-variant bg-white font-body text-body-sm"
                              maxLength={1000}
                            />
                            <button
                              type="button"
                              disabled={savingNote}
                              onClick={() => handleSaveInlineNote(bill.id)}
                              aria-label="Save note"
                              className="p-1.5 rounded-sm bg-success text-white"
                            >
                              {savingNote ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              aria-label="Cancel note edit"
                              className="p-1.5 rounded-sm border border-light-outline-variant text-light-on-surface-variant"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="font-body text-body-sm text-light-on-surface-variant truncate block">
                            {bill.notes || '—'}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setModalBill(bill)}
                            title="View full AI breakdown"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(bill.id);
                              setEditingNoteText(bill.notes || '');
                            }}
                            title="Edit notes"
                            aria-label="Edit notes"
                            className="p-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === bill.id}
                            onClick={() => handleDelete(bill)}
                            title="Delete bill"
                            aria-label="Delete bill"
                            className="p-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-danger hover:border-danger/40 disabled:opacity-50"
                          >
                            {deletingId === bill.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List (360px friendly) */}
            <div className="md:hidden divide-y divide-light-outline-variant">
              {bills.map((bill) => (
                <div key={bill.id} className="p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-title text-title-md text-light-on-surface">
                        {bill.billingMonth}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {bill.provider} · {bill.unitsConsumed} kWh
                      </p>
                    </div>
                    <StatusBadge status={bill.slabStatus} lang={lang} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                      {formatPKR(bill.totalAmount)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setModalBill(bill)}
                        className="px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant font-label text-label-sm"
                      >
                        Details &amp; Notes
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === bill.id}
                        onClick={() => handleDelete(bill)}
                        aria-label="Delete bill"
                        className="p-1.5 rounded-DEFAULT border border-light-outline-variant text-danger"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {bill.notes && (
                    <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low px-3 py-2 rounded-sm">
                      {bill.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination Footer */}
            <div className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-3">
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                Showing page {pagination.page} of {pagination.totalPages} ({pagination.totalCount}{' '}
                bills total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <BillDetailModal
        bill={modalBill}
        lang={lang}
        onClose={() => setModalBill(null)}
        onUpdated={handleModalUpdate}
      />
    </AppShell>
  );
}
