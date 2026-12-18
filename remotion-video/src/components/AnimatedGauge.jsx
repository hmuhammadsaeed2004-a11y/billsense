import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { THEME } from '../theme';

export const AnimatedGauge = () => {
  const frame = useCurrentFrame();

  // Animate units smoothly across Scene 2 narration: 60 -> 142 (Safe) -> 184 (Near Limit) -> 214 (Crossed) -> 184
  const units = Math.round(
    interpolate(frame, [0, 80, 150, 220, 310, 385], [60, 142, 142, 184, 214, 184], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const status = units > 200 ? 'Crossed' : units >= 170 ? 'Near Limit' : 'Safe';
  const accent =
    status === 'Crossed' ? THEME.danger : status === 'Near Limit' ? THEME.terracotta : THEME.success;
  const badgeBg =
    status === 'Crossed'
      ? THEME.dangerSoft
      : status === 'Near Limit'
        ? THEME.warningSoft
        : THEME.successSoft;
  const badgeInk =
    status === 'Crossed'
      ? THEME.dangerInk
      : status === 'Near Limit'
        ? THEME.warningInk
        : THEME.successInk;

  const radius = 150;
  const cx = 200;
  const cy = 190;
  const ratio = Math.min(1, Math.max(0.02, units / 200));
  const endAngle = Math.PI * (1 - ratio);
  const endX = cx + radius * Math.cos(endAngle);
  const endY = cy - radius * Math.sin(endAngle);
  const arcPath =
    ratio >= 1
      ? `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`
      : `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${endX.toFixed(1)} ${endY.toFixed(1)}`;

  return (
    <div
      style={{
        backgroundColor: THEME.card,
        border: `1.5px solid ${THEME.border}`,
        borderRadius: 28,
        padding: '36px 40px',
        boxShadow: '0 20px 50px rgba(5, 3, 3, 0.06)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 18,
        width: 560,
      }}
    >
      <div
        style={{
          padding: '8px 18px',
          borderRadius: 999,
          backgroundColor: badgeBg,
          color: badgeInk,
          fontFamily: THEME.fontBody,
          fontSize: 18,
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <span style={{ width: 10, height: 10, borderRadius: 99, backgroundColor: accent }} />
        <span>
          {status === 'Crossed'
            ? 'Crossed 200 kWh — Non-Protected!'
            : status === 'Near Limit'
              ? `Near Limit — ${200 - units} kWh left`
              : `Safe Protected Slab — ${200 - units} kWh buffer`}
        </span>
      </div>

      <svg viewBox="0 0 400 230" style={{ width: 420, height: 240 }}>
        {/* Track */}
        <path
          d="M 50 190 A 150 150 0 0 1 350 190"
          fill="none"
          stroke="#E7E1DC"
          strokeWidth="28"
          strokeLinecap="round"
        />
        {/* Active Arc */}
        <path
          d={arcPath}
          fill="none"
          stroke={accent}
          strokeWidth="28"
          strokeLinecap="round"
        />
        <text
          x="200"
          y="150"
          textAnchor="middle"
          fill={THEME.ink}
          style={{ fontFamily: THEME.fontDisplay, fontSize: 64, fontWeight: 800 }}
        >
          {units}
        </text>
        <text
          x="200"
          y="186"
          textAnchor="middle"
          fill={THEME.muted}
          style={{ fontFamily: THEME.fontBody, fontSize: 22, fontWeight: 600 }}
        >
          of 200 kWh Cap
        </text>
        <text
          x="42"
          y="220"
          textAnchor="start"
          fill={THEME.muted}
          style={{ fontFamily: THEME.fontMono, fontSize: 18 }}
        >
          0
        </text>
        <text
          x="358"
          y="220"
          textAnchor="end"
          fill={THEME.muted}
          style={{ fontFamily: THEME.fontMono, fontSize: 18 }}
        >
          200
        </text>
      </svg>

      {/* Rate Comparison Footer */}
      <div style={{ display: 'flex', gap: 16, width: '100%' }}>
        <div
          style={{
            flex: 1,
            padding: '14px 18px',
            borderRadius: 14,
            backgroundColor: THEME.bgLow,
            border: `1px solid ${THEME.border}`,
          }}
        >
          <div style={{ fontSize: 14, color: THEME.muted, fontFamily: THEME.fontBody }}>
            Protected Rate (≤200)
          </div>
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: THEME.success,
              fontFamily: THEME.fontMono,
              marginTop: 4,
            }}
          >
            Rs. 22.90/kWh
          </div>
        </div>
        <div
          style={{
            flex: 1,
            padding: '14px 18px',
            borderRadius: 14,
            backgroundColor: status === 'Crossed' ? THEME.dangerSoft : THEME.bgLow,
            border: `1px solid ${status === 'Crossed' ? THEME.danger : THEME.border}`,
          }}
        >
          <div style={{ fontSize: 14, color: THEME.muted, fontFamily: THEME.fontBody }}>
            Non-Protected (201+)
          </div>
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: THEME.danger,
              fontFamily: THEME.fontMono,
              marginTop: 4,
            }}
          >
            Rs. 34.26/kWh
          </div>
        </div>
      </div>
    </div>
  );
};
