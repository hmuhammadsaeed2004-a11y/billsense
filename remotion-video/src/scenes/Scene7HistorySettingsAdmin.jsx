import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../theme';
import { BrowserFrame } from '../components/BrowserFrame';
import { ProgressBar } from '../components/ProgressBar';

export const Scene7HistorySettingsAdmin = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 16 } });
  // Part A (frames 0..195): History & Settings side-by-side
  // Part B (frames 195..440): Admin Panel Hero spotlight
  const adminEnter = spring({ frame: Math.max(0, frame - 195), fps, config: { damping: 16 } });
  const partAOpacity = interpolate(frame, [182, 202], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isAdminPhase = frame >= 195;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.bg,
        padding: '44px 72px 96px',
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
      }}
    >
      {/* Dynamic Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          opacity: headerSpring,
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
            {isAdminPhase
              ? 'ROLE-PROTECTED ADMIN PANEL · /admin'
              : 'FULL CRUD HISTORY & HOUSEHOLD SETTINGS'}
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
            {isAdminPhase
              ? 'Platform Analytics, Protected Slab Split & User Management'
              : 'Searchable Bill History & Saved Home Appliances'}
          </h2>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {['Search & Filter', 'Owner-Scoped CRUD', 'Admin RBAC'].map((tag) => (
            <span
              key={tag}
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                backgroundColor: THEME.card,
                border: `1px solid ${THEME.border}`,
                fontFamily: THEME.fontMono,
                fontSize: 14,
                color: THEME.muted,
                fontWeight: 600,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Stage Area */}
      <div style={{ position: 'relative', flex: 1 }}>
        {/* Phase A: History + Settings Side by Side */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 28,
            opacity: partAOpacity,
          }}
        >
          <BrowserFrame
            src="screens/06-history.png"
            url="billsense.app/history"
            delay={4}
            width={870}
            height={680}
            scaleEnd={1.03}
          />
          <BrowserFrame
            src="screens/07-settings.png"
            url="billsense.app/settings"
            delay={14}
            width={870}
            height={680}
            scaleEnd={1.03}
          />
        </div>

        {/* Phase B: Admin Panel Hero Spotlight */}
        {frame >= 188 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: adminEnter,
              transform: `scale(${interpolate(adminEnter, [0, 1], [0.94, 1])})`,
            }}
          >
            <BrowserFrame
              src="screens/08-admin.png"
              url="billsense.app/admin"
              delay={195}
              width={1420}
              height={700}
              scaleEnd={1.03}
            />
          </div>
        )}
      </div>

      <ProgressBar activeIndex={6} />
    </AbsoluteFill>
  );
};
