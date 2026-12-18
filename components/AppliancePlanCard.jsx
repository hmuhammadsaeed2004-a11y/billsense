import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Snowflake,
  Flame,
  Droplets,
  PowerOff,
  Fan,
  Zap,
  History,
} from 'lucide-react';
import { formatPKR, sumApplianceSavings, calculateSlabMetrics } from '@/lib/tariff';
import { getTranslations } from '@/lib/i18n';

function pickApplianceIcon(name = '') {
  const lower = name.toLowerCase();
  if (lower.includes('ac') || lower.includes('cool') || lower.includes('fridge') || lower.includes('freezer') || lower.includes('اے سی') || lower.includes('فریج')) {
    return Snowflake;
  }
  if (lower.includes('iron') || lower.includes('geyser') || lower.includes('heater') || lower.includes('استری') || lower.includes('گیزر')) {
    return Flame;
  }
  if (lower.includes('pump') || lower.includes('motor') || lower.includes('water') || lower.includes('پانی') || lower.includes('موٹر')) {
    return Droplets;
  }
  if (lower.includes('fan') || lower.includes('پنکھ')) {
    return Fan;
  }
  if (lower.includes('tv') || lower.includes('microwave') || lower.includes('standby') || lower.includes('unplug')) {
    return PowerOff;
  }
  return Zap;
}

export default function AppliancePlanCard({ bill, lang = 'en' }) {
  const t = getTranslations(lang);
  const isUrduContent = bill?.analysisLanguage === 'ur';
  const rtlClass = isUrduContent ? 'rtl-text' : '';

  const plan = bill?.appliancePlan || [];
  const savings = sumApplianceSavings(plan);
  const projectedUnits = Math.max(0, (bill?.unitsConsumed || 0) - savings.kwh);
  const projectedMetrics = calculateSlabMetrics(projectedUnits);

  const bannerStyles =
    bill?.slabStatus === 'Crossed'
      ? 'bg-danger-container border-danger/30 text-on-danger-container'
      : bill?.slabStatus === 'Near Limit'
        ? 'bg-warning-container border-warm-amber text-on-warning-container'
        : 'bg-success-container border-success/30 text-on-success-container';

  const BannerIcon = bill?.slabStatus === 'Safe' ? CheckCircle2 : AlertTriangle;
  const bannerIconColor =
    bill?.slabStatus === 'Crossed'
      ? 'text-danger'
      : bill?.slabStatus === 'Near Limit'
        ? 'text-warning'
        : 'text-success';

  return (
    <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col justify-between gap-gutter-lg">
      <div className="flex flex-col gap-gutter-md">
        <header className="flex items-start justify-between gap-gutter-sm">
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-lg text-light-on-surface">
              {t.dashboard.aiPlanTitle}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {t.dashboard.aiPlanSubtitle}
            </p>
          </div>
          <span className="w-9 h-9 rounded-DEFAULT bg-terracotta-soft text-light-primary flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </span>
        </header>

        {/* Slab Warning / Status Banner */}
        {bill?.slabWarning && (
          <div className={`flex items-start gap-3 p-3.5 rounded-md border ${bannerStyles}`}>
            <BannerIcon className={`w-5 h-5 shrink-0 mt-0.5 ${bannerIconColor}`} aria-hidden="true" />
            <div className={`flex flex-col gap-0.5 flex-1 ${rtlClass}`}>
              <span className="font-label text-label-md">
                {bill.slabStatus === 'Crossed'
                  ? `Protected Slab Crossed (${bill.unitsConsumed - 200} kWh over 200)`
                  : bill.slabStatus === 'Near Limit'
                    ? `Slab Threshold Warning (${bill.unitsRemainingBefore200} kWh left)`
                    : `Safe Protected Slab (${bill.unitsRemainingBefore200} kWh buffer)`}
              </span>
              <p className="font-body text-body-sm">{bill.slabWarning}</p>
            </div>
          </div>
        )}

        {/* History Comparison Insight */}
        {bill?.historyComparison?.insight && (
          <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant">
            <History className="w-4 h-4 text-light-on-surface-variant shrink-0 mt-0.5" aria-hidden="true" />
            <p className={`font-body text-body-sm text-light-on-surface-variant flex-1 ${rtlClass}`}>
              {bill.historyComparison.insight}
            </p>
          </div>
        )}

        {/* Structured AI Appliance Recommendations */}
        <div className="flex flex-col gap-2.5">
          {plan.map((item, idx) => {
            const Icon = pickApplianceIcon(item.appliance);
            return (
              <div
                key={`${item.appliance}-${idx}`}
                className="flex items-center justify-between gap-3 p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-warm-taupe transition-colors duration-state-change"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span className="w-9 h-9 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className={`flex flex-col min-w-0 flex-1 ${rtlClass}`}>
                    <span className="font-title text-title-md text-light-on-surface">
                      {item.appliance}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {item.action}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap tabular-nums">
                    -{Math.round(item.estimatedKwhSaved)} kWh
                  </span>
                  <span className="font-mono text-mono-sm text-success tabular-nums">
                    {formatPKR(item.estimatedRsSaved)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Projected Summary */}
      <footer className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            {t.dashboard.projectedMonthEnd}
          </span>
          <span className="font-title text-title-md text-success tabular-nums">
            {projectedUnits} kWh · {projectedMetrics.slabStatus} Slab
          </span>
        </div>
        <div className="text-right">
          <span className="block font-body text-body-sm text-light-on-surface-variant">
            Est. Monthly Savings
          </span>
          <span className="font-title text-title-md text-light-primary tabular-nums">
            {formatPKR(savings.rs)} ({Math.round(savings.kwh)} kWh)
          </span>
        </div>
      </footer>
    </article>
  );
}
