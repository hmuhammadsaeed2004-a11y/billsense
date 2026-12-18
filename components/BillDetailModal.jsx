'use client';

import { useState, useEffect } from 'react';
import { X, Save, Loader2, Cpu, Calendar, Zap } from 'lucide-react';
import StatusBadge from './StatusBadge';
import FeedbackWidget from './FeedbackWidget';
import { formatPKR, sumApplianceSavings } from '@/lib/tariff';

export default function BillDetailModal({
  bill,
  lang = 'en',
  onClose,
  onUpdated = null,
}) {
  const [notes, setNotes] = useState(bill?.notes || '');
  const [savingNotes, setSavingNotes] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setNotes(bill?.notes || '');
    setSaveMessage('');
    setError('');
  }, [bill]);

  if (!bill) return null;

  const isUrdu = bill.analysisLanguage === 'ur';
  const rtlClass = isUrdu ? 'rtl-text' : '';
  const totalSavings = sumApplianceSavings(bill.appliancePlan || []);

  async function handleSaveNotes(e) {
    e.preventDefault();
    setSavingNotes(true);
    setError('');
    setSaveMessage('');
    try {
      const res = await fetch(`/api/bills/${bill.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update notes.');
      }
      setSaveMessage('Notes saved.');
      if (onUpdated) onUpdated(data.bill);
    } catch (err) {
      setError(err.message || 'Unable to save notes.');
    } finally {
      setSavingNotes(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-background/45 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bill-modal-title"
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-gutter-xl shadow-2xl flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-4">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 id="bill-modal-title" className="font-headline text-headline-md text-light-on-surface">
                {bill.billingMonth} · {bill.provider}
              </h3>
              <StatusBadge status={bill.slabStatus} lang={lang} />
            </div>
            <div className="flex flex-wrap items-center gap-3 text-body-sm text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="font-mono text-mono-sm">{bill.aiModel}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {bill.createdAt
                    ? new Date(bill.createdAt).toLocaleDateString('en-PK', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : ''}
                </span>
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bill details"
            className="w-9 h-9 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Core Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
            <span className="block font-body text-body-sm text-light-on-surface-variant">Units</span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {bill.unitsConsumed} kWh
            </span>
          </div>
          <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
            <span className="block font-body text-body-sm text-light-on-surface-variant">Total Bill</span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {formatPKR(bill.totalAmount)}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
            <span className="block font-body text-body-sm text-light-on-surface-variant">Peak / Off-Peak</span>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              {bill.peakUnits || 0} / {bill.offPeakUnits || 0}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-success-container/60 border border-success/20">
            <span className="block font-body text-body-sm text-on-success-container">AI Savings</span>
            <span className="font-title text-title-md text-success tabular-nums">
              {formatPKR(totalSavings.rs)}
            </span>
          </div>
        </div>

        {/* Summary & History Insight */}
        <div className={`space-y-2.5 ${rtlClass}`}>
          <p className="font-body text-body-md text-light-on-surface">{bill.summary}</p>
          {bill.historyComparison?.insight && (
            <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low p-3 rounded-md border border-light-outline-variant">
              {bill.historyComparison.insight}
            </p>
          )}
        </div>

        {/* Appliance Plan List */}
        {bill.appliancePlan?.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-title text-title-md text-light-on-surface flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <span>AI Appliance Savings Plan</span>
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {bill.appliancePlan.map((tip, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant"
                >
                  <div className={`min-w-0 flex-1 ${rtlClass}`}>
                    <p className="font-title text-title-md text-light-on-surface">{tip.appliance}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{tip.action}</p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="block font-label text-label-sm text-success">
                      -{Math.round(tip.estimatedKwhSaved)} kWh
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {formatPKR(tip.estimatedRsSaved)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Editable Personal Notes */}
        <form onSubmit={handleSaveNotes} className="space-y-2 pt-2 border-t border-light-outline-variant">
          <label htmlFor="bill-notes" className="block font-title text-title-md text-light-on-surface">
            Household Notes
          </label>
          <textarea
            id="bill-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={1000}
            placeholder="Add notes (e.g., guests stayed 1 week, AC serviced on 12th)..."
            className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
          <div className="flex items-center justify-between gap-3">
            <div className="text-body-sm">
              {saveMessage && <span className="text-success font-medium">{saveMessage}</span>}
              {error && <span className="text-danger">{error}</span>}
            </div>
            <button
              type="submit"
              disabled={savingNotes}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors disabled:opacity-60"
            >
              {savingNotes ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Notes</span>
            </button>
          </div>
        </form>

        {/* Accuracy Feedback */}
        <FeedbackWidget
          billId={bill.id}
          initialFeedback={bill.feedback}
          lang={lang}
          onSubmitted={(fb) => {
            if (onUpdated) onUpdated({ ...bill, feedback: fb });
          }}
        />
      </div>
    </div>
  );
}
