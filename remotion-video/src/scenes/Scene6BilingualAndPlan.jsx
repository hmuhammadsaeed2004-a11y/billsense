import React from 'react';
import { AbsoluteFill, Img, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../theme';
import { ProgressBar } from '../components/ProgressBar';

const TIPS = [
  { name: 'Inverter AC (1.5 Ton)', tip: 'Reduce 1 hr/day & set 26°C Eco mode', kwh: '-30 kWh', rs: 'Rs. 820' },
  { name: 'Electric Iron', tip: 'Shift off 6 PM – 10 PM peak window', kwh: '-18 kWh', rs: 'Rs. 450' },
  { name: 'Water Pump', tip: 'Run morning refill 7 AM – 9 AM off-peak', kwh: '-14 kWh', rs: 'Rs. 320' },
  { name: 'Refrigerator', tip: 'Check door seals & winter thermostat', kwh: '-10 kWh', rs: 'Rs. 260' },
];

export const Scene6BilingualAndPlan = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 16 } });
  // Switch smoothly from EN to Urdu around frame 45
  const urduMix = interpolate(frame, [45, 70], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isUrduActive = frame >= 58;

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
      {/* Header + Animated EN | اردو Toggle */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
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
            BILINGUAL EXPERIENCE · ENGLISH &amp; اردو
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
            Instant Language Toggle &amp; AI Appliance Savings Plan
          </h2>
        </div>

        {/* Live Animated Language Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: 6,
            borderRadius: 999,
            backgroundColor: THEME.card,
            border: `2px solid ${THEME.border}`,
            boxShadow: '0 8px 24px rgba(5,3,3,0.07)',
          }}
        >
          <span
            style={{
              padding: '10px 24px',
              borderRadius: 999,
              backgroundColor: !isUrduActive ? THEME.darkBg : 'transparent',
              color: !isUrduActive ? '#FFFFFF' : THEME.muted,
              fontFamily: THEME.fontDisplay,
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            EN
          </span>
          <span
            style={{
              padding: '10px 24px',
              borderRadius: 999,
              backgroundColor: isUrduActive ? THEME.primary : 'transparent',
              color: isUrduActive ? '#FFFFFF' : THEME.muted,
              fontFamily: THEME.fontDisplay,
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            اردو
          </span>
        </div>
      </div>

      {/* Main Split: Crossfading EN -> Urdu Screenshot + Staggered Appliance Tips */}
      <div style={{ display: 'flex', gap: 36, alignItems: 'center', flex: 1 }}>
        {/* Crossfading Browser Showcase */}
        <div
          style={{
            width: 1120,
            height: 680,
            borderRadius: 22,
            backgroundColor: THEME.card,
            border: `1.5px solid ${THEME.border}`,
            boxShadow: '0 28px 70px rgba(21, 19, 16, 0.16)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              height: 44,
              backgroundColor: '#F6F1EC',
              borderBottom: `1px solid ${THEME.border}`,
              display: 'flex',
              alignItems: 'center',
              padding: '0 18px',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', gap: 8 }}>
              <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: '#EE6A5F' }} />
              <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: '#F4BF4F' }} />
              <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: '#61C554' }} />
            </div>
            <span style={{ fontFamily: THEME.fontMono, fontSize: 13, color: THEME.muted }}>
              {isUrduActive ? 'billsense.app/dashboard · اردو' : 'billsense.app/dashboard · EN'}
            </span>
            <div style={{ width: 48 }} />
          </div>

          <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
            <Img
              src={staticFile('screens/03-dashboard-en.png')}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top center',
              }}
            />
            <Img
              src={staticFile('screens/04-dashboard-ur.png')}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top center',
                opacity: urduMix,
              }}
            />
          </div>
        </div>

        {/* Right Appliance Savings Plan Cards */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              padding: '22px 24px',
              borderRadius: 20,
              backgroundColor: THEME.card,
              border: `1.5px solid ${THEME.border}`,
              boxShadow: '0 14px 36px rgba(5,3,3,0.06)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ fontFamily: THEME.fontDisplay, fontSize: 24, fontWeight: 800, color: THEME.ink }}>
              AI Appliance Savings Plan
            </div>
            <div style={{ fontFamily: THEME.fontBody, fontSize: 16, color: THEME.muted }}>
              Tailored to your saved household appliances
            </div>

            {TIPS.map((item, idx) => {
              const s = spring({ frame: Math.max(0, frame - 18 - idx * 14), fps, config: { damping: 16 } });
              return (
                <div
                  key={item.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '14px 16px',
                    borderRadius: 14,
                    backgroundColor: THEME.bgLow,
                    border: `1px solid ${THEME.border}`,
                    opacity: s,
                    transform: `translateX(${interpolate(s, [0, 1], [28, 0])}px)`,
                  }}
                >
                  <div>
                    <div style={{ fontFamily: THEME.fontDisplay, fontSize: 18, fontWeight: 700, color: THEME.ink }}>
                      {item.name}
                    </div>
                    <div style={{ fontFamily: THEME.fontBody, fontSize: 14, color: THEME.muted }}>
                      {item.tip}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '4px 10px',
                        borderRadius: 999,
                        backgroundColor: THEME.successSoft,
                        color: THEME.successInk,
                        fontFamily: THEME.fontMono,
                        fontSize: 14,
                        fontWeight: 700,
                      }}
                    >
                      {item.kwh}
                    </span>
                    <div
                      style={{
                        fontFamily: THEME.fontMono,
                        fontSize: 14,
                        fontWeight: 700,
                        color: THEME.success,
                        marginTop: 4,
                      }}
                    >
                      {item.rs}
                    </div>
                  </div>
                </div>
              );
            })}

            <div
              style={{
                marginTop: 6,
                paddingTop: 14,
                borderTop: `1px solid ${THEME.border}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontFamily: THEME.fontBody, fontSize: 16, color: THEME.muted }}>
                Projected Savings
              </span>
              <span
                style={{
                  fontFamily: THEME.fontDisplay,
                  fontSize: 24,
                  fontWeight: 800,
                  color: THEME.success,
                }}
              >
                Rs. 1,850 / mo (-72 kWh)
              </span>
            </div>
          </div>
        </div>
      </div>

      <ProgressBar activeIndex={5} />
    </AbsoluteFill>
  );
};
