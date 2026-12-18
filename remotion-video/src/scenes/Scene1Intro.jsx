import React from 'react';
import { AbsoluteFill, Img, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../theme';
import { ProgressBar } from '../components/ProgressBar';

const PROVIDERS = ['LESCO', 'MEPCO', 'K-Electric', 'IESCO', 'GEPCO', 'FESCO', 'PESCO'];

export const Scene1Intro = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({ frame, fps, config: { damping: 14, stiffness: 100 } });
  const titleSpring = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 16 } });
  const subSpring = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 16 } });
  const chipsSpring = spring({ frame: Math.max(0, frame - 36), fps, config: { damping: 18 } });

  const glowScale = interpolate(frame, [0, 120], [0.9, 1.15]);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 38%, #2A1D16 0%, ${THEME.darkBg} 68%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 100px 60px',
        overflow: 'hidden',
      }}
    >
      {/* Ambient terracotta radial glow */}
      <div
        style={{
          position: 'absolute',
          width: 720,
          height: 720,
          borderRadius: 999,
          background: 'radial-gradient(circle, rgba(221,98,46,0.28) 0%, rgba(221,98,46,0) 70%)',
          transform: `scale(${glowScale})`,
          pointerEvents: 'none',
        }}
      />

      {/* Logo Card */}
      <div
        style={{
          transform: `scale(${interpolate(logoSpring, [0, 1], [0.65, 1])})`,
          opacity: logoSpring,
          width: 210,
          height: 210,
          borderRadius: 36,
          overflow: 'hidden',
          border: '2px solid rgba(255, 181, 154, 0.35)',
          boxShadow: '0 24px 70px rgba(221, 98, 46, 0.38)',
          marginBottom: 34,
        }}
      >
        <Img
          src={staticFile('billsense-logo.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {/* Badge */}
      <div
        style={{
          opacity: titleSpring,
          transform: `translateY(${interpolate(titleSpring, [0, 1], [24, 0])}px)`,
          padding: '8px 22px',
          borderRadius: 999,
          backgroundColor: 'rgba(221, 98, 46, 0.18)',
          border: '1px solid rgba(255, 181, 154, 0.4)',
          color: '#FFB59A',
          fontFamily: THEME.fontBody,
          fontSize: 18,
          fontWeight: 600,
          letterSpacing: 0.6,
          marginBottom: 18,
        }}
      >
        AI-POWERED HOUSEHOLD ELECTRICITY &amp; TARIFF SLAB ANALYZER
      </div>

      {/* Main Title */}
      <h1
        style={{
          margin: 0,
          fontFamily: THEME.fontDisplay,
          fontSize: 84,
          fontWeight: 800,
          color: THEME.darkText,
          letterSpacing: -2,
          lineHeight: 1.05,
          textAlign: 'center',
          opacity: titleSpring,
          transform: `translateY(${interpolate(titleSpring, [0, 1], [32, 0])}px)`,
        }}
      >
        Meet <span style={{ color: THEME.terracotta }}>BillSense</span>
      </h1>

      {/* Subtitle */}
      <p
        style={{
          margin: '20px 0 0',
          maxWidth: 960,
          textAlign: 'center',
          fontFamily: THEME.fontBody,
          fontSize: 28,
          lineHeight: 1.45,
          color: '#D5C7BC',
          opacity: subSpring,
          transform: `translateY(${interpolate(subSpring, [0, 1], [24, 0])}px)`,
        }}
      >
        Stay under the <strong style={{ color: '#FFFFFF' }}>200 kWh Protected Slab</strong>, track
        monthly usage with Gemini Vision AI, and get personalized appliance savings plans in{' '}
        <strong style={{ color: '#FFB59A' }}>English &amp; اردو</strong>.
      </p>

      {/* Supported Utilities Row */}
      <div
        style={{
          display: 'flex',
          gap: 12,
          marginTop: 34,
          opacity: chipsSpring,
          transform: `translateY(${interpolate(chipsSpring, [0, 1], [20, 0])}px)`,
        }}
      >
        {PROVIDERS.map((p) => (
          <span
            key={p}
            style={{
              padding: '8px 18px',
              borderRadius: 10,
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(226,217,208,0.18)',
              fontFamily: THEME.fontMono,
              fontSize: 16,
              color: '#E7E1DC',
            }}
          >
            {p}
          </span>
        ))}
      </div>

      <ProgressBar activeIndex={0} dark />
    </AbsoluteFill>
  );
};
