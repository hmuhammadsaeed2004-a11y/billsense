import React from 'react';
import { Img, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../theme';

export const BrowserFrame = ({
  src,
  url = 'billsense.app/dashboard',
  delay = 0,
  width = 1120,
  height = 680,
  panY = 0,
  scaleEnd = 1.02,
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 16, stiffness: 90, mass: 0.9 },
  });

  const translateY = interpolate(enter, [0, 1], [60, 0]);
  const opacity = interpolate(enter, [0, 1], [0, 1]);
  const slowZoom = interpolate(frame, [delay, delay + 180], [1, scaleEnd], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scrollOffset = interpolate(frame, [delay + 20, delay + 150], [0, panY], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 22,
        backgroundColor: THEME.card,
        border: `1.5px solid ${THEME.border}`,
        boxShadow: '0 28px 70px rgba(21, 19, 16, 0.16), 0 6px 18px rgba(98, 59, 48, 0.08)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        opacity,
        transform: `translateY(${translateY}px)`,
        ...style,
      }}
    >
      {/* Top Browser Chrome */}
      <div
        style={{
          height: 44,
          backgroundColor: '#F6F1EC',
          borderBottom: `1px solid ${THEME.border}`,
          display: 'flex',
          alignItems: 'center',
          padding: '0 18px',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: '#EE6A5F' }} />
          <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: '#F4BF4F' }} />
          <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: '#61C554' }} />
        </div>
        <div
          style={{
            flex: 1,
            maxWidth: 460,
            margin: '0 auto',
            height: 26,
            borderRadius: 8,
            backgroundColor: THEME.card,
            border: `1px solid ${THEME.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: THEME.fontMono,
            fontSize: 13,
            color: THEME.muted,
          }}
        >
          https://{url}
        </div>
        <div style={{ width: 52 }} />
      </div>

      {/* Viewport Content */}
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          position: 'relative',
          backgroundColor: THEME.bg,
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            transform: `scale(${slowZoom}) translateY(${scrollOffset}px)`,
            transformOrigin: 'top center',
          }}
        />
      </div>
    </div>
  );
};
