'use client';

import { AlertCircle, CheckCircle2, RefreshCw, X } from 'lucide-react';

export function ErrorBanner({ message, onRetry = null, onDismiss = null }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-md bg-danger-container border border-danger/25 text-on-danger-container"
    >
      <div className="flex items-start gap-2.5 min-w-0 flex-1">
        <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-body text-body-md">{message}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-danger/30 text-on-danger-container font-label text-label-md hover:bg-white transition-colors duration-state-change"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss alert"
            className="p-1 rounded-DEFAULT hover:bg-danger/10 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

export function SuccessBanner({ message, onDismiss = null }) {
  if (!message) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 px-4 py-3 rounded-md bg-success-container border border-success/25 text-on-success-container"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
        <p className="font-body text-body-md">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 rounded-DEFAULT hover:bg-success/10 transition-colors shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
