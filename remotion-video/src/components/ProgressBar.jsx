import React from 'react';
import { THEME, CHAPTERS } from '../theme';

export const ProgressBar = ({ activeIndex = 0, dark = false }) => {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 24,
        left: 64,
        right: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 20px',
        borderRadius: 999,
        backgroundColor: dark ? 'rgba(33, 31, 28, 0.85)' : 'rgba(255, 255, 255, 0.88)',
        border: `1px solid ${dark ? '#3E3630' : THEME.border}`,
        backdropFilter: 'blur(8px)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.06)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 99,
            backgroundColor: THEME.terracotta,
          }}
        />
        <span
          style={{
            fontFamily: THEME.fontDisplay,
            fontWeight: 700,
            fontSize: 15,
            color: dark ? THEME.darkText : THEME.ink,
          }}
        >
          BillSense
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {CHAPTERS.map((label, idx) => {
          const isCurrent = idx === activeIndex;
          const isDone = idx < activeIndex;
          return (
            <div
              key={label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: isCurrent ? '4px 12px' : '4px 8px',
                borderRadius: 999,
                backgroundColor: isCurrent
                  ? THEME.primary
                  : isDone
                    ? dark
                      ? 'rgba(221, 98, 46, 0.22)'
                      : THEME.terracottaSoft
                    : 'transparent',
                color: isCurrent
                  ? '#FFFFFF'
                  : isDone
                    ? THEME.terracotta
                    : dark
                      ? '#9C8A80'
                      : '#8B7168',
                fontFamily: THEME.fontBody,
                fontSize: 13,
                fontWeight: isCurrent ? 700 : 500,
              }}
            >
              <span>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
