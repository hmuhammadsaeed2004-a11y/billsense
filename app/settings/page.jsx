'use client';

import { useState, useEffect, useCallback } from 'react';
import { Save, Plus, X, Loader2, Check, Cpu } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { SettingsSkeleton } from '@/components/Skeletons';
import { ErrorBanner, SuccessBanner } from '@/components/ErrorBanner';
import { UTILITY_PROVIDERS, PRESET_APPLIANCES, DAILY_ANALYSIS_LIMIT } from '@/lib/tariff';
import { getTranslations } from '@/lib/i18n';

export default function SettingsPage() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    provider: 'LESCO',
    city: 'Lahore',
    meterNumber: '',
    language: 'en',
    appliances: [],
  });
  const [quota, setQuota] = useState({
    usedToday: 0,
    dailyLimit: DAILY_ANALYSIS_LIMIT,
    remainingToday: DAILY_ANALYSIS_LIMIT,
  });
  const [customAppliance, setCustomAppliance] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const t = getTranslations(form.language);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/settings', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to load settings.');

      setUser(data.settings);
      setForm({
        name: data.settings.name || '',
        email: data.settings.email || '',
        provider: data.settings.provider || 'LESCO',
        city: data.settings.city || '',
        meterNumber: data.settings.meterNumber || '',
        language: data.settings.language || 'en',
        appliances: data.settings.appliances || [],
      });
      if (data.quota) setQuota(data.quota);
    } catch (err) {
      setError(err.message || 'Could not load your preferences.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  function toggleAppliance(name) {
    setForm((prev) => {
      const exists = prev.appliances.includes(name);
      return {
        ...prev,
        appliances: exists
          ? prev.appliances.filter((item) => item !== name)
          : [...prev.appliances, name],
      };
    });
  }

  function handleAddCustomAppliance(e) {
    e.preventDefault();
    const cleaned = customAppliance.trim();
    if (!cleaned) return;
    if (form.appliances.includes(cleaned)) {
      setCustomAppliance('');
      return;
    }
    if (form.appliances.length >= 30) {
      setError('You can save up to 30 home appliances.');
      return;
    }
    setForm((prev) => ({ ...prev, appliances: [...prev.appliances, cleaned] }));
    setCustomAppliance('');
  }

  async function saveSettings(payload) {
    setSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save preferences.');

      setUser(data.settings);
      setForm((prev) => ({ ...prev, ...data.settings }));
      setSuccessMsg(getTranslations(data.settings.language).settings.savedMsg);
    } catch (err) {
      setError(err.message || 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    saveSettings({
      name: form.name,
      provider: form.provider,
      city: form.city,
      meterNumber: form.meterNumber,
      language: form.language,
      appliances: form.appliances,
    });
  }

  async function handleTopLanguageSwitch(nextLang) {
    setForm((prev) => ({ ...prev, language: nextLang }));
    await saveSettings({ language: nextLang });
  }

  const customAddedAppliances = form.appliances.filter((a) => !PRESET_APPLIANCES.includes(a));

  return (
    <AppShell
      user={user}
      lang={form.language}
      onLanguageChange={handleTopLanguageSwitch}
      title={t.settings.title}
      subtitle={t.settings.subtitle}
    >
      <ErrorBanner message={error} onRetry={loadSettings} onDismiss={() => setError('')} />
      <SuccessBanner message={successMsg} onDismiss={() => setSuccessMsg('')} />

      {loading ? (
        <SettingsSkeleton />
      ) : (
        <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
          {/* Left Column: Profile + Language + Quota */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col gap-4">
              <h2 className="font-title text-title-lg text-light-on-surface">
                {t.settings.profileSection}
              </h2>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="settings-name" className="font-label text-label-md text-light-on-surface">
                  Full Name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="settings-email" className="font-label text-label-md text-light-on-surface">
                  Email Address
                </label>
                <input
                  id="settings-email"
                  type="email"
                  disabled
                  value={form.email}
                  className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant font-body text-body-md cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="settings-provider" className="font-label text-label-md text-light-on-surface">
                    Utility Provider
                  </label>
                  <select
                    id="settings-provider"
                    value={form.provider}
                    onChange={(e) => setForm((p) => ({ ...p, provider: e.target.value }))}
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
                  <label htmlFor="settings-city" className="font-label text-label-md text-light-on-surface">
                    City
                  </label>
                  <input
                    id="settings-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    placeholder="Lahore"
                    className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="settings-meter" className="font-label text-label-md text-light-on-surface">
                  Meter / Reference Number (Optional)
                </label>
                <input
                  id="settings-meter"
                  type="text"
                  value={form.meterNumber}
                  onChange={(e) => setForm((p) => ({ ...p, meterNumber: e.target.value }))}
                  placeholder="e.g., 4419-LESCO"
                  className="w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
            </section>

            {/* Preferred Language */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col gap-4">
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  {t.settings.languageSection}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Used for dashboard labels and every new AI appliance savings plan.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { code: 'en', title: 'English', desc: 'Clear household English' },
                  { code: 'ur', title: 'اردو (Urdu)', desc: 'آسان گھریلو اردو' },
                ].map((opt) => {
                  const selected = form.language === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, language: opt.code }))}
                      className={`p-4 rounded-lg border text-left transition-colors ${
                        selected
                          ? 'bg-terracotta-soft border-light-primary text-light-on-surface'
                          : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant hover:border-warm-taupe'
                      }`}
                    >
                      <span className="block font-title text-title-md text-light-on-surface">
                        {opt.title}
                      </span>
                      <span className="block font-body text-body-sm text-light-on-surface-variant mt-0.5">
                        {opt.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Daily AI Quota Card */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-card flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-DEFAULT bg-terracotta-soft text-light-primary flex items-center justify-center shrink-0">
                  <Cpu className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-title text-title-md text-light-on-surface">
                    Daily AI Analysis Quota
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Resets daily at 00:00 UTC
                  </p>
                </div>
              </div>
              <span className="font-mono text-mono-sm px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface tabular-nums">
                {quota.usedToday} / {quota.dailyLimit} used
              </span>
            </section>
          </div>

          {/* Right Column: Saved Home Appliances */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col gap-5 h-full justify-between">
              <div className="flex flex-col gap-4">
                <div>
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    {t.settings.appliancesSection}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                    Select the appliances in your home so BillSense AI tailors your savings plan to
                    what you actually run.
                  </p>
                </div>

                {/* Preset Appliances Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PRESET_APPLIANCES.map((appliance) => {
                    const active = form.appliances.includes(appliance);
                    return (
                      <button
                        key={appliance}
                        type="button"
                        onClick={() => toggleAppliance(appliance)}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-md border text-left font-label text-label-md transition-colors ${
                          active
                            ? 'bg-terracotta-soft border-light-primary text-light-primary'
                            : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant hover:border-warm-taupe'
                        }`}
                      >
                        <span className="truncate">{appliance}</span>
                        {active && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Appliances Tags */}
                {customAddedAppliances.length > 0 && (
                  <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Custom Appliances
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {customAddedAppliances.map((item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-terracotta-soft border border-light-primary/30 text-light-primary font-label text-label-sm"
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            onClick={() => toggleAppliance(item)}
                            aria-label={`Remove ${item}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add Custom Appliance Input */}
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={customAppliance}
                    onChange={(e) => setCustomAppliance(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCustomAppliance(e);
                    }}
                    placeholder="Add custom appliance (e.g., Electric Kettle)"
                    maxLength={60}
                    className="flex-1 px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomAppliance}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-DEFAULT bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md hover:opacity-90"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-3">
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {form.appliances.length} appliances selected
                </span>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{saving ? 'Saving...' : t.settings.saveBtn}</span>
                </button>
              </div>
            </section>
          </div>
        </form>
      )}
    </AppShell>
  );
}
