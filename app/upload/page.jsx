'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  CloudUpload,
  FileText,
  Image as ImageIcon,
  Sparkles,
  Loader2,
  X,
  CheckCircle2,
  ArrowRight,
  Zap,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import SlabGauge from '@/components/SlabGauge';
import AppliancePlanCard from '@/components/AppliancePlanCard';
import StatusBadge from '@/components/StatusBadge';
import FeedbackWidget from '@/components/FeedbackWidget';
import { ErrorBanner } from '@/components/ErrorBanner';
import { formatPKR, DAILY_ANALYSIS_LIMIT } from '@/lib/tariff';
import { getTranslations } from '@/lib/i18n';

const SAMPLE_BILL_TEXT = `LESCO Electricity Bill
Billing Month: December 2026
Reference No: 14-11234-4419000
Tariff: A-1a (01) Domestic Protected
Units Consumed: 186 kWh
Peak Units: 32 kWh
Off-Peak Units: 154 kWh
Total Payable Within Due Date: Rs. 6,540`;

const PIPELINE_STEPS = [
  'Validating bill input & daily quota',
  'Loading your previous 3 bills & saved appliances',
  'Running Gemini Vision & 200-unit tariff reasoning',
  'Verifying structured JSON & saving to history',
];

export default function UploadPage() {
  const fileInputRef = useRef(null);

  const [user, setUser] = useState(null);
  const [lang, setLang] = useState('en');
  const [quota, setQuota] = useState({
    usedToday: 0,
    dailyLimit: DAILY_ANALYSIS_LIMIT,
    remainingToday: DAILY_ANALYSIS_LIMIT,
  });

  const [mode, setMode] = useState('image'); // 'image' | 'text'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [rawText, setRawText] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState('');
  const [resultBill, setResultBill] = useState(null);

  const t = getTranslations(lang);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          setLang(data.user?.language || 'en');
          if (data.quota) setQuota(data.quota);
        }
      } catch {
        // Non-blocking
      }
    }
    loadUser();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!analyzing) {
      setActiveStep(0);
      return;
    }
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev < PIPELINE_STEPS.length - 1 ? prev + 1 : prev));
    }, 1100);
    return () => clearInterval(interval);
  }, [analyzing]);

  async function handleLanguageChange(nextLang) {
    setLang(nextLang);
    try {
      await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: nextLang }),
      });
    } catch {
      // Ignore background save error
    }
  }

  function handleFileSelection(file) {
    setError('');
    if (!file) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setError('Invalid file format. Please upload a JPG or PNG electricity bill photo.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File exceeds the 5 MB limit. Please upload a smaller JPG or PNG image.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function clearSelectedFile() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      setMode('image');
      handleFileSelection(file);
    }
  }

  async function handleAnalyze(e) {
    e.preventDefault();
    setError('');

    if (mode === 'image' && !selectedFile) {
      setError('Please select or drop a JPG/PNG bill image first.');
      return;
    }

    if (mode === 'text' && rawText.trim().length < 10) {
      setError('Please enter at least 10 characters of bill text or consumption details.');
      return;
    }

    setAnalyzing(true);
    setResultBill(null);

    try {
      let res;
      if (mode === 'image') {
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('language', lang);
        res = await fetch('/api/bills/analyze', {
          method: 'POST',
          body: formData,
        });
      } else {
        res = await fetch('/api/bills/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rawText: rawText.trim(),
            language: lang,
          }),
        });
      }

      const data = await res.json();
      if (!res.ok) {
        if (data.quota) setQuota(data.quota);
        throw new Error(data.error || 'Bill analysis failed. Please try again.');
      }

      setResultBill(data.bill);
      if (data.quota) setQuota(data.quota);
    } catch (err) {
      setError(err.message || 'Unable to analyze bill right now.');
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <AppShell
      user={user}
      lang={lang}
      onLanguageChange={handleLanguageChange}
      title={t.upload.title}
      subtitle={t.upload.subtitle}
      headerActions={
        <span className="font-mono text-mono-sm px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant tabular-nums">
          Daily AI Quota: {quota.usedToday}/{quota.dailyLimit}
        </span>
      }
    >
      <ErrorBanner message={error} onDismiss={() => setError('')} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Upload / Manual Input Form */}
        <section className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col gap-5">
          {/* Input Mode Switcher */}
          <div className="grid grid-cols-2 p-1 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
            <button
              type="button"
              onClick={() => {
                setMode('image');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-2 py-2 px-3 rounded-sm font-label text-label-md transition-colors ${
                mode === 'image'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <ImageIcon className="w-4 h-4" aria-hidden="true" />
              <span>{t.upload.tabImage}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('text');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-2 py-2 px-3 rounded-sm font-label text-label-md transition-colors ${
                mode === 'text'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>{t.upload.tabText}</span>
            </button>
          </div>

          <form onSubmit={handleAnalyze} className="flex flex-col gap-5">
            {mode === 'image' ? (
              <div className="flex flex-col gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={(e) => handleFileSelection(e.target.files?.[0])}
                />

                {!previewUrl ? (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-3 ${
                      isDragging
                        ? 'border-light-primary bg-terracotta-soft/50'
                        : 'border-warm-taupe bg-light-surface-container-low hover:border-light-primary'
                    }`}
                  >
                    <span className="w-14 h-14 rounded-xl bg-terracotta-soft text-light-primary flex items-center justify-center">
                      <CloudUpload className="w-7 h-7" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <p className="font-title text-title-md text-light-on-surface">
                        {t.upload.dropTitle}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {t.upload.dropHint}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="relative rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                    <img
                      src={previewUrl}
                      alt="Selected electricity bill preview"
                      className="w-full max-h-80 object-contain bg-light-inverse-surface/5"
                    />
                    <div className="p-3 bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-label text-label-md text-light-on-surface truncate">
                          {selectedFile?.name}
                        </p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant">
                          {((selectedFile?.size || 0) / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={clearSelectedFile}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-DEFAULT border border-light-outline-variant text-light-on-surface-variant hover:text-danger hover:border-danger/40 font-label text-label-sm"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="raw-bill-text"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Paste OCR Text or Enter Bill Details
                  </label>
                  <button
                    type="button"
                    onClick={() => setRawText(SAMPLE_BILL_TEXT)}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Fill sample LESCO bill
                  </button>
                </div>
                <textarea
                  id="raw-bill-text"
                  rows={8}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Example: LESCO December 2026, Units Consumed: 184 kWh, Peak: 34, Off-Peak: 150, Total Amount: Rs. 6,420"
                  className="w-full px-3.5 py-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Great when a bill photo is blurry or you want to simulate an upcoming meter reading.
                </p>
              </div>
            )}

            {/* Output Language Indicator */}
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                AI Advice Language
              </span>
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'ur' ? 'اردو (Urdu)' : 'English'}
              </span>
            </div>

            <button
              type="submit"
              disabled={analyzing || quota.remainingToday <= 0}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors disabled:opacity-60"
            >
              {analyzing ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
              <span>{analyzing ? t.upload.analyzing : t.upload.analyzeBtn}</span>
            </button>
          </form>

          {/* Animated Step Progress while Analyzing */}
          {analyzing && (
            <div className="rounded-lg bg-terracotta-soft/60 border border-light-surface-variant p-4 space-y-2.5">
              {PIPELINE_STEPS.map((label, idx) => (
                <div key={label} className="flex items-center gap-2.5 text-body-sm">
                  {idx < activeStep ? (
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                  ) : idx === activeStep ? (
                    <Loader2 className="w-4 h-4 text-light-primary animate-spin shrink-0" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-warm-taupe shrink-0" />
                  )}
                  <span
                    className={
                      idx <= activeStep
                        ? 'text-light-on-surface font-medium'
                        : 'text-light-on-surface-variant'
                    }
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right: Instant Structured AI Result Breakdown */}
        <section className="xl:col-span-7 flex flex-col gap-gutter-lg">
          {!resultBill ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 sm:p-12 shadow-card text-center flex flex-col items-center justify-center gap-3 min-h-[420px]">
              <span className="w-14 h-14 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-light-primary flex items-center justify-center">
                <Zap className="w-7 h-7" aria-hidden="true" />
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Instant AI Breakdown Appears Here
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                Upload your bill photo or paste text on the left. BillSense will extract units,
                peak/off-peak split, 200-unit slab risk, history comparison, and your custom
                appliance savings plan.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-lg">
              {/* Extracted Bill Header Card */}
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col gap-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-mono-sm text-light-primary bg-terracotta-soft px-2.5 py-0.5 rounded-full">
                      Analyzed with {resultBill.aiModel}
                    </span>
                    <h2 className="font-headline text-headline-lg text-light-on-surface mt-2">
                      {resultBill.billingMonth} · {resultBill.provider}
                    </h2>
                  </div>
                  <StatusBadge status={resultBill.slabStatus} lang={lang} />
                </div>

                {/* Extracted Numbers */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
                    <span className="block font-body text-body-sm text-light-on-surface-variant">
                      Units Consumed
                    </span>
                    <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                      {resultBill.unitsConsumed} kWh
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
                    <span className="block font-body text-body-sm text-light-on-surface-variant">
                      Total Amount
                    </span>
                    <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                      {formatPKR(resultBill.totalAmount)}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
                    <span className="block font-body text-body-sm text-light-on-surface-variant">
                      Peak Units
                    </span>
                    <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                      {resultBill.peakUnits || 0} kWh
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
                    <span className="block font-body text-body-sm text-light-on-surface-variant">
                      Off-Peak Units
                    </span>
                    <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                      {resultBill.offPeakUnits || 0} kWh
                    </span>
                  </div>
                </div>

                <SlabGauge unitsConsumed={resultBill.unitsConsumed} lang={lang} />

                <p
                  className={`font-body text-body-md text-light-on-surface ${
                    resultBill.analysisLanguage === 'ur' ? 'rtl-text' : ''
                  }`}
                >
                  {resultBill.summary}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline"
                  >
                    <span>View updated Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/history"
                    className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface"
                  >
                    Manage in Bill History
                  </Link>
                </div>
              </article>

              {/* AI Appliance Savings Plan */}
              <AppliancePlanCard bill={resultBill} lang={lang} />

              {/* "Was this accurate?" Feedback Widget */}
              <FeedbackWidget
                billId={resultBill.id}
                initialFeedback={resultBill.feedback}
                lang={lang}
                onSubmitted={(fb) => setResultBill((prev) => (prev ? { ...prev, feedback: fb } : prev))}
              />
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
