import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../theme';
import { AnimatedGauge } from '../components/AnimatedGauge';
import { ProgressBar } from '../components/ProgressBar';

export const Scene2SlabProblem = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftEnter = spring({ frame, fps, config: { damping: 16 } });
  const rightEnter = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 16 } });

  const tiers = [
    { label: 'Safe Slab', range: '< 170 kWh', desc: 'Lowest Protected rate with healthy headroom', bg: THEME.successSoft, ink: THEME.successInk, dot: THEME.success },
    { label: 'Near Limit', range: '170 – 200 kWh', desc: 'Early warning before tariff jumps to Non-Protected', bg: THEME.warningSoft, ink: THEME.warningInk, dot: THEME.warning },
    { label: 'Crossed Cap', range: '> 200 kWh', desc: 'Non-Protected rate spikes bill by +Rs. 2,140+/mo', bg: THEME.dangerSoft, ink: THEME.dangerInk, dot: THEME.danger },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.bg,
        padding: '74px 90px 100px',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 60,
      }}
    >
      {/* Left Narrative */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          opacity: leftEnter,
          transform: `translateX(${interpolate(leftEnter, [0, 1], [-40, 0])}px)`,
        }}
      >
        <span
          style={{
            alignSelf: 'flex-start',
            padding: '7px 16px',
            borderRadius: 999,
            backgroundColor: THEME.terracottaSoft,
            color: THEME.primary,
            fontFamily: THEME.fontBody,
            fontSize: 16,
            fontWeight: 700,
          }}
        >
          WHY 200 kWh MATTERS
        </span>

        <h2
          style={{
            margin: 0,
            fontFamily: THEME.fontDisplay,
            fontSize: 56,
            lineHeight: 1.12,
            letterSpacing: -1,
            color: THEME.ink,
          }}
        >
          Just <span style={{ color: THEME.primary }}>1 extra unit</span> over 200 can spike your
          entire bill.
        </h2>

        <p
          style={{
            margin: 0,
            fontFamily: THEME.fontBody,
            fontSize: 22,
            lineHeight: 1.5,
            color: THEME.muted,
          }}
        >
          BillSense deterministically monitors your household tariff slab and alerts you before you
          lose Protected domestic status.
        </p>

        {/* 3 Tier Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 8 }}>
          {tiers.map((tier, idx) => {
            const s = spring({ frame: Math.max(0, frame - 20 - idx * 10), fps, config: { damping: 16 } });
            return (
              <div
                key={tier.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px 22px',
                  borderRadius: 16,
                  backgroundColor: THEME.card,
                  border: `1.5px solid ${THEME.border}`,
                  opacity: s,
                  transform: `translateY(${interpolate(s, [0, 1], [20, 0])}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: tier.dot }} />
                  <div>
                    <div style={{ fontFamily: THEME.fontDisplay, fontSize: 20, fontWeight: 700, color: THEME.ink }}>
                      {tier.label}
                    </div>
                    <div style={{ fontFamily: THEME.fontBody, fontSize: 16, color: THEME.muted }}>
                      {tier.desc}
                    </div>
                  </div>
                </div>
                <span
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    backgroundColor: tier.bg,
                    color: tier.ink,
                    fontFamily: THEME.fontMono,
                    fontSize: 15,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tier.range}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Live Animated Gauge */}
      <div
        style={{
          opacity: rightEnter,
          transform: `scale(${interpolate(rightEnter, [0, 1], [0.9, 1])})`,
        }}
      >
        <AnimatedGauge />
      </div>

      <ProgressBar activeIndex={1} />
    </AbsoluteFill>
  );
};
