import React from 'react';
import { AbsoluteFill, Img, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../theme';
import { ProgressBar } from '../components/ProgressBar';

const STACK = [
  'Next.js 14 App Router',
  'Tailwind CSS',
  'Recharts',
  'MongoDB Atlas + Mongoose',
  'Google Gemini Vision AI',
  'Google OAuth 2.0',
  'JWT + bcryptjs',
  'Zod Schema Validation',
];

export const Scene8Outro = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({ frame, fps, config: { damping: 15 } });
  const textSpring = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 16 } });
  const ctaSpring = spring({ frame: Math.max(0, frame - 40), fps, config: { damping: 16 } });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 42%, #2B1D16 0%, ${THEME.darkBg} 70%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 110px 70px',
        gap: 28,
      }}
    >
      {/* Logo */}
      <div
        style={{
          width: 148,
          height: 148,
          borderRadius: 28,
          overflow: 'hidden',
          border: '2px solid rgba(255, 181, 154, 0.4)',
          boxShadow: '0 22px 60px rgba(221, 98, 46, 0.35)',
          opacity: logoSpring,
          transform: `scale(${interpolate(logoSpring, [0, 1], [0.75, 1])})`,
        }}
      >
        <Img
          src={staticFile('billsense-logo.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {/* Headline */}
      <div
        style={{
          textAlign: 'center',
          opacity: textSpring,
          transform: `translateY(${interpolate(textSpring, [0, 1], [24, 0])}px)`,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontFamily: THEME.fontDisplay,
            fontSize: 68,
            fontWeight: 800,
            color: THEME.darkText,
            letterSpacing: -1.5,
          }}
        >
          Bill<span style={{ color: THEME.terracotta }}>Sense</span>
        </h2>
        <p
          style={{
            margin: '12px 0 0',
            fontFamily: THEME.fontBody,
            fontSize: 26,
            color: '#D5C7BC',
          }}
        >
          Production-Ready Full-Stack AI Electricity &amp; Tariff Slab Analyzer
        </p>
      </div>

      {/* Tech Stack Pills */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 14,
          maxWidth: 1120,
        }}
      >
        {STACK.map((tech, idx) => {
          const s = spring({ frame: Math.max(0, frame - 18 - idx * 4), fps, config: { damping: 16 } });
          return (
            <span
              key={tech}
              style={{
                padding: '10px 22px',
                borderRadius: 12,
                backgroundColor: 'rgba(255, 255, 255, 0.07)',
                border: '1px solid rgba(255, 181, 154, 0.25)',
                color: '#F6F0EA',
                fontFamily: THEME.fontMono,
                fontSize: 18,
                fontWeight: 600,
                opacity: s,
                transform: `translateY(${interpolate(s, [0, 1], [16, 0])}px)`,
              }}
            >
              {tech}
            </span>
          );
        })}
      </div>

      {/* Vercel Ready CTA Pill */}
      <div
        style={{
          marginTop: 10,
          padding: '16px 36px',
          borderRadius: 999,
          backgroundColor: THEME.terracotta,
          color: '#FFFFFF',
          fontFamily: THEME.fontDisplay,
          fontSize: 24,
          fontWeight: 700,
          boxShadow: '0 16px 40px rgba(221, 98, 46, 0.45)',
          opacity: ctaSpring,
          transform: `scale(${interpolate(ctaSpring, [0, 1], [0.9, 1])})`,
        }}
      >
        Smarter Bills · Protected Slabs · Deployable on Vercel
      </div>

      <ProgressBar activeIndex={7} dark />
    </AbsoluteFill>
  );
};
