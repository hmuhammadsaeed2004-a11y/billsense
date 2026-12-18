import { calculateSlabMetrics, PROTECTED_SLAB_LIMIT } from '@/lib/tariff';
import { getTranslations } from '@/lib/i18n';

export default function SlabGauge({ unitsConsumed = 0, lang = 'en' }) {
  const t = getTranslations(lang);
  const metrics = calculateSlabMetrics(unitsConsumed);

  // Semi-circle geometry: center (110, 110), radius 86, from 180deg (left) to 0deg (right)
  const radius = 86;
  const cx = 110;
  const cy = 110;
  const clampedRatio = Math.min(1, Math.max(0, metrics.units / PROTECTED_SLAB_LIMIT));

  // Angle goes from PI (180 deg) down to 0 (0 deg)
  const endAngle = Math.PI * (1 - clampedRatio);
  const endX = cx + radius * Math.cos(endAngle);
  const endY = cy - radius * Math.sin(endAngle);

  const arcPath =
    clampedRatio <= 0
      ? ''
      : clampedRatio >= 1
        ? `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`
        : `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${endX.toFixed(1)} ${endY.toFixed(1)}`;

  const barColor =
    metrics.slabStatus === 'Crossed'
      ? 'bg-danger'
      : metrics.slabStatus === 'Near Limit'
        ? 'bg-terracotta'
        : 'bg-success';

  const gradientId = `slabGaugeGrad-${metrics.slabStatus.replace(/\s+/g, '')}`;

  const gradStops =
    metrics.slabStatus === 'Crossed'
      ? ['#DD622E', '#B91C1C', '#7F1D1D']
      : metrics.slabStatus === 'Near Limit'
        ? ['#E2955F', '#DD622E', '#A33802']
        : ['#4ADE80', '#16A34A', '#15803D'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg">
      {/* Semi-Circular SVG Gauge */}
      <div className="md:col-span-5 flex flex-col items-center justify-center">
        <svg
          viewBox="0 0 220 132"
          className="w-full max-w-[220px]"
          role="img"
          aria-label={`Tariff slab gauge: ${metrics.units} out of ${PROTECTED_SLAB_LIMIT} kWh used`}
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={gradStops[0]} />
              <stop offset="60%" stopColor={gradStops[1]} />
              <stop offset="100%" stopColor={gradStops[2]} />
            </linearGradient>
          </defs>

          {/* Track Arc */}
          <path
            d="M 24 110 A 86 86 0 0 1 196 110"
            fill="none"
            stroke="#E7E1DC"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Active Progress Arc */}
          {arcPath && (
            <path
              d={arcPath}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth="16"
              strokeLinecap="round"
            />
          )}

          {/* Center Value */}
          <text
            x="110"
            y="88"
            textAnchor="middle"
            fill="#050303"
            className="font-headline tabular-nums"
            fontSize="28"
          >
            {metrics.units}
          </text>
          <text
            x="110"
            y="108"
            textAnchor="middle"
            fill="#58423A"
            className="font-body"
            fontSize="12"
            fontWeight="500"
          >
            of {PROTECTED_SLAB_LIMIT} kWh
          </text>

          {/* Min / Max Labels */}
          <text x="20" y="128" textAnchor="start" fill="#58423A" className="font-mono" fontSize="11">
            0
          </text>
          <text x="200" y="128" textAnchor="end" fill="#58423A" className="font-mono" fontSize="11">
            {PROTECTED_SLAB_LIMIT}
          </text>
        </svg>
      </div>

      {/* Gauge Metrics & Slab Rate Comparison */}
      <div className="md:col-span-7 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {t.dashboard.slabUtilization}
          </span>
          <span
            className={`font-title text-title-md tabular-nums ${
              metrics.slabStatus === 'Crossed'
                ? 'text-danger'
                : metrics.slabStatus === 'Near Limit'
                  ? 'text-light-primary'
                  : 'text-success'
            }`}
          >
            {metrics.units > PROTECTED_SLAB_LIMIT
              ? `${Math.round((metrics.units / PROTECTED_SLAB_LIMIT) * 100)}% (Over Cap)`
              : `${metrics.utilizationPercent}% Used`}
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
            style={{ width: `${metrics.utilizationPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="p-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
            <span className="block font-body text-body-sm text-light-on-surface-variant">
              {t.dashboard.currentRate}
            </span>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              Rs. {metrics.currentRatePerKwh.toFixed(2)} / kWh
            </span>
          </div>
          <div className="p-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
            <span className="block font-body text-body-sm text-light-on-surface-variant">
              {t.dashboard.nextSlab}
            </span>
            <span className="font-title text-title-md text-danger tabular-nums">
              Rs. {metrics.nextSlabRatePerKwh.toFixed(2)} / kWh
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
