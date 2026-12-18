import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../theme';
import { BrowserFrame } from '../components/BrowserFrame';
import { ProgressBar } from '../components/ProgressBar';

export const Scene3LandingAuth = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 16 } });
  const badgeSpring = spring({ frame: Math.max(0, frame - 35), fps, config: { damping: 15 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.bg,
        padding: '48px 72px 96px',
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
      }}
    >
      {/* Top Title Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          opacity: headerSpring,
          transform: `translateY(${interpolate(headerSpring, [0, 1], [20, 0])}px)`,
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
            LANDING &amp; ROLE-AWARE AUTHENTICATION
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
            Public Landing Page, Email Auth &amp; Continue with Google
          </h2>
        </div>

        {/* Role Routing Pills */}
        <div
          style={{
            display: 'flex',
            gap: 12,
            opacity: badgeSpring,
            transform: `translateY(${interpolate(badgeSpring, [0, 1], [16, 0])}px)`,
          }}
        >
          <span
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              backgroundColor: THEME.card,
              border: `1.5px solid ${THEME.border}`,
              fontFamily: THEME.fontMono,
              fontSize: 15,
              color: THEME.ink,
              fontWeight: 700,
            }}
          >
            User → /dashboard
          </span>
          <span
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              backgroundColor: THEME.terracottaSoft,
              border: `1.5px solid ${THEME.terracotta}`,
              fontFamily: THEME.fontMono,
              fontSize: 15,
              color: THEME.primary,
              fontWeight: 700,
            }}
          >
            Admin → /admin
          </span>
        </div>
      </div>

      {/* Dual Browser Showcase */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 32, flex: 1 }}>
        <BrowserFrame
          src="screens/01-landing.png"
          url="billsense.app/"
          delay={6}
          width={1060}
          height={680}
          scaleEnd={1.03}
        />
        <BrowserFrame
          src="screens/02-login.png"
          url="billsense.app/login"
          delay={22}
          width={680}
          height={680}
          scaleEnd={1.03}
        />
      </div>

      <ProgressBar activeIndex={2} />
    </AbsoluteFill>
  );
};
