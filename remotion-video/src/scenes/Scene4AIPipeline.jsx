import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../theme';
import { BrowserFrame } from '../components/BrowserFrame';
import { ProgressBar } from '../components/ProgressBar';

const STEPS = [
  { num: '01', title: 'Auth & Rate Limit', desc: 'HTTP-only JWT session + 20 AI analyses/day cap' },
  { num: '02', title: 'Validate Input', desc: 'JPG/PNG (≤5 MB) magic-byte check or OCR text' },
  { num: '03', title: 'Load Context', desc: 'Fetch last 3 bills, appliances & EN/اردو preference' },
  { num: '04', title: 'Gemini Vision + Reasoning', desc: 'Extract units, amount, peak/off-peak & 200-unit slab' },
  { num: '05', title: 'Strict Zod Verification', desc: 'Validate structured JSON output (graceful 502 guard)' },
  { num: '06', title: 'Store to MongoDB Atlas', desc: 'Persist breakdown, model name & userId ownership' },
  { num: '07', title: 'Present & Feedback', desc: 'Render live gauge, tips & "Was this accurate?" widget' },
];

export const Scene4AIPipeline = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 16 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.bg,
        padding: '48px 72px 96px',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      {/* Header */}
      <div
        style={{
          opacity: headerSpring,
          transform: `translateY(${interpolate(headerSpring, [0, 1], [18, 0])}px)`,
        }}
      >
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
          POST /api/bills/analyze · LEVEL 3 AI PIPELINE
        </span>
        <h2
          style={{
            margin: '10px 0 0',
            fontFamily: THEME.fontDisplay,
            fontSize: 44,
            color: THEME.ink,
            letterSpacing: -0.8,
          }}
        >
          Strict 7-Step Google Gemini Vision &amp; Tariff Reasoning
        </h2>
      </div>

      {/* Main Split: Upload Screen + Animated 7-Step Checklist */}
      <div style={{ display: 'flex', gap: 36, alignItems: 'center', flex: 1 }}>
        <BrowserFrame
          src="screens/05-upload.png"
          url="billsense.app/upload"
          delay={6}
          width={1060}
          height={680}
          scaleEnd={1.03}
        />

        {/* 7-Step Vertical Pipeline */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 11,
          }}
        >
          {STEPS.map((step, idx) => {
            const appearAt = 24 + idx * 48;
            const s = spring({ frame: Math.max(0, frame - appearAt), fps, config: { damping: 16 } });
            const isActive = frame >= appearAt && frame < appearAt + 52;
            const isDone = frame >= appearAt + 52;

            return (
              <div
                key={step.num}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '13px 18px',
                  borderRadius: 14,
                  backgroundColor: isActive ? THEME.terracottaSoft : THEME.card,
                  border: `1.5px solid ${
                    isActive ? THEME.terracotta : isDone ? '#BBF7D0' : THEME.border
                  }`,
                  boxShadow: isActive ? '0 8px 20px rgba(221, 98, 46, 0.14)' : 'none',
                  opacity: s,
                  transform: `translateX(${interpolate(s, [0, 1], [36, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: isDone
                      ? THEME.success
                      : isActive
                        ? THEME.primary
                        : THEME.bgLow,
                    color: isDone || isActive ? '#FFFFFF' : THEME.muted,
                    fontFamily: THEME.fontMono,
                    fontSize: 14,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isDone ? '✓' : step.num}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: THEME.fontDisplay,
                      fontSize: 18,
                      fontWeight: 700,
                      color: THEME.ink,
                    }}
                  >
                    {step.title}
                  </div>
                  <div
                    style={{
                      fontFamily: THEME.fontBody,
                      fontSize: 14,
                      color: THEME.muted,
                    }}
                  >
                    {step.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ProgressBar activeIndex={3} />
    </AbsoluteFill>
  );
};
