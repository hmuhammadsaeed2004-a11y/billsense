'use client';

import { useState } from 'react';
import { ThumbsUp, ThumbsDown, CheckCircle2, Loader2 } from 'lucide-react';
import { getTranslations } from '@/lib/i18n';

export default function FeedbackWidget({ billId, initialFeedback = null, lang = 'en', onSubmitted = null }) {
  const t = getTranslations(lang);
  const [selected, setSelected] = useState(
    initialFeedback && typeof initialFeedback.accurate === 'boolean' ? initialFeedback.accurate : null
  );
  const [comment, setComment] = useState(initialFeedback?.comment || '');
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(Boolean(initialFeedback?.submittedAt));
  const [error, setError] = useState('');

  async function submitFeedback(accurateChoice, noteText = comment) {
    setSelected(accurateChoice);
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`/api/bills/${billId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accurate: accurateChoice,
          comment: noteText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit feedback.');
      }
      setSaved(true);
      if (onSubmitted) onSubmitted(data.feedback);
    } catch (err) {
      setError(err.message || 'Unable to save feedback.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-title text-title-md text-light-on-surface">
            {t.upload.feedbackTitle}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Verify extracted units, bill amount, and slab classification.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitFeedback(true)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT font-label text-label-md border transition-colors duration-state-change ${
              selected === true
                ? 'bg-success text-on-success border-success'
                : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-success-container hover:text-on-success-container'
            }`}
          >
            <ThumbsUp className="w-4 h-4" aria-hidden="true" />
            <span>{t.upload.feedbackYes}</span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => submitFeedback(false)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT font-label text-label-md border transition-colors duration-state-change ${
              selected === false
                ? 'bg-danger text-on-danger border-danger'
                : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-danger-container hover:text-on-danger-container'
            }`}
          >
            <ThumbsDown className="w-4 h-4" aria-hidden="true" />
            <span>{t.upload.feedbackNo}</span>
          </button>
        </div>
      </div>

      {selected !== null && (
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              setSaved(false);
            }}
            placeholder="Optional note (e.g., actual units were 188 kWh)..."
            maxLength={500}
            className="flex-1 px-3 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitFeedback(selected, comment)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Save Note</span>
          </button>
        </div>
      )}

      {saved && !error && (
        <div className="flex items-center gap-1.5 text-success font-label text-label-md">
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          <span>{t.upload.feedbackThanks}</span>
        </div>
      )}

      {error && <p className="text-danger font-body text-body-sm">{error}</p>}
    </div>
  );
}
