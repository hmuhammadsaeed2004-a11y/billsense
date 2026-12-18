import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../theme';
import { BrowserFrame } from '../components/BrowserFrame';
import { ProgressBar } from '../components/ProgressBar';

const KPIS = [
  { label: 'Current Usage', value: '184 kWh', tag: '+12.2% vs last month', color: THEME.primary, bg: THEME.terracottaSoft },
  { label: 'Estimated Bill', value: 'Rs. 6,420', tag: 'Protected (Under 200)', color: THEME.ink, bg: THEME.bgLow },
  { label: 'Slab Headroom', value: '16 kWh left', tag: 'Near 200 kWh Limit', color: THEME.warningInk, bg: THEME.warningSoft },
  { label: 'AI Savings Plan', value: 'Rs. 1,850', tag: '72 kWh / month saved', color: THEME.success, bg: THEME.successSoft },
];

export const Scene5Dashboard = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 16 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.bg,
        padding: '42px 72px 96px',
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          opacity: headerSpring,
          transform: `translateY(${interpolate(headerSpring, [0, 1], [18, 0])}px)`,
        }}
      >
        <div>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: 999,
              backgroundColor: THEME.terracottaSoft,
              color: THEME.primary,
              fontFamily: THEME.fontBody,
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            HOUSEHOLD SAAS DASHBOARD · /dashboard
          </span>
          <h2
            style={{
              margin: '8px 0 0',
              fontFamily: THEME.fontDisplay,
              fontSize: 42,
              color: THEME.ink,
              letterSpacing: -0.8,
            }}
          >
            KPIs, 200-Unit Gauge &amp; 6-Month Recharts Trend
          </h2>
        </div>

        {/* Floating KPI Callout Strip */}
        <div style={{ display: 'flex', gap: 12 }}>
          {KPIS.map((kpi, idx) => {
            const s = spring({ frame: Math.max(0, frame - 20 - idx * 10), fps, config: { damping: 15 } });
            return (
              <div
                key={kpi.label}
                style={{
                  padding: '10px 16px',
                  borderRadius: 14,
                  backgroundColor: THEME.card,
                  border: `1.5px solid ${THEME.border}`,
                  boxShadow: '0 6px 18px rgba(5,3,3,0.05)',
                  opacity: s,
                  transform: `translateY(${interpolate(s, [0, 1], [18, 0])}px)`,
                }}
              >
                <div style={{ fontSize: 12, color: THEME.muted, fontFamily: THEME.fontBody }}>
                  {kpi.label}
                </div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: kpi.color,
                    fontFamily: THEME.fontDisplay,
                  }}
                >
                  {kpi.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hero Full-Width Live Dashboard Screenshot */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <BrowserFrame
          src="screens/03-dashboard-en.png"
          url="billsense.app/dashboard"
          delay={6}
          width={1420}
          height={710}
          scaleEnd={1.03}
        />
      </div>

      <ProgressBar activeIndex={4} />
    </AbsoluteFill>
  );
};
