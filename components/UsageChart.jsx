'use client';

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import { formatPKR, PROTECTED_SLAB_LIMIT } from '@/lib/tariff';
import { getTranslations } from '@/lib/i18n';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 shadow-lg">
      <p className="font-title text-title-md text-light-on-surface">{item.billingMonth}</p>
      <p className="font-body text-body-sm text-light-on-surface-variant mb-1.5">{item.provider}</p>
      <div className="flex flex-col gap-0.5 text-body-sm tabular-nums">
        <span className="text-light-on-surface font-medium">
          Usage: <strong className="text-light-primary">{item.unitsConsumed} kWh</strong>
        </span>
        <span className="text-light-on-surface-variant">
          Total Bill: <strong className="text-light-on-surface">{formatPKR(item.totalAmount)}</strong>
        </span>
        <span className="text-light-on-surface-variant">
          Slab: <strong className="text-light-on-surface">{item.slabStatus}</strong>
        </span>
      </div>
    </div>
  );
}

function getBarColor(slabStatus, isLatest) {
  if (slabStatus === 'Crossed') return '#B91C1C';
  if (slabStatus === 'Near Limit') return isLatest ? '#DD622E' : '#DD622E';
  return isLatest ? '#DD622E' : '#E2955F';
}

export default function UsageChart({ data = [], lang = 'en' }) {
  const t = getTranslations(lang);

  if (!data || data.length === 0) {
    return (
      <div className="h-[220px] rounded-lg border border-dashed border-light-outline-variant bg-light-surface-container-low flex items-center justify-center p-6 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Upload bills across billing months to see your 6-month usage trend vs the 200 kWh cap.
        </p>
      </div>
    );
  }

  const maxUnits = Math.max(250, ...data.map((d) => Number(d.unitsConsumed) || 0) + 30);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-title text-title-md text-light-on-surface">
          {t.dashboard.trendTitle}
        </span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant">
            <span className="w-2.5 h-2.5 rounded-sm bg-terracotta inline-block" aria-hidden="true" />
            <span>{t.dashboard.monthlyKwh}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant">
            <span
              className="w-3.5 border-t-2 border-dashed border-espresso inline-block"
              aria-hidden="true"
            />
            <span>{t.dashboard.capLabel}</span>
          </span>
        </div>
      </div>

      <div className="w-full h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 14, right: 12, left: -16, bottom: 2 }}>
            <CartesianGrid stroke="#E7E1DC" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="shortMonth"
              tick={{ fill: '#58423A', fontSize: 12 }}
              axisLine={{ stroke: '#E2D9D0' }}
              tickLine={false}
            />
            <YAxis
              domain={[0, Math.ceil(maxUnits / 50) * 50]}
              tick={{ fill: '#58423A', fontSize: 11, fontFamily: 'var(--font-source-code-pro), monospace' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(221, 98, 46, 0.06)' }} />
            <ReferenceLine
              y={PROTECTED_SLAB_LIMIT}
              stroke="#623B30"
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
            <Bar dataKey="unitsConsumed" barSize={34} radius={[8, 8, 2, 2]}>
              {data.map((entry, idx) => (
                <Cell
                  key={entry.id || idx}
                  fill={getBarColor(entry.slabStatus, idx === data.length - 1)}
                  fillOpacity={idx === data.length - 1 ? 1 : 0.82}
                />
              ))}
            </Bar>
            <Line
              type="monotone"
              dataKey="unitsConsumed"
              stroke="#623B30"
              strokeWidth={2}
              dot={{ r: 3.5, fill: '#FFFFFF', stroke: '#623B30', strokeWidth: 2 }}
              activeDot={{ r: 5, fill: '#DD622E', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
