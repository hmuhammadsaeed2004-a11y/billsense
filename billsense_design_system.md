---
name: "BillSense — Warm Editorial SaaS"
description: "A warm, approachable SaaS dashboard design system pairing linen-cream surfaces, crisp white cards, and terracotta-orange accents for household electricity analytics."
---

## Overview

BillSense is an AI-powered electricity bill and tariff slab analyzer for households. The design system adapts the warm, approachable clarity of modern fintech and insurance dashboards—pairing a soft linen-cream canvas (`#F2ECE6`) with crisp white elevated cards (`#FFFFFF`), deep ink typography (`#050303`), and warm terracotta-orange accents (`#DD622E`). The interface feels calm, transparent, and trustworthy, turning complex utility tariff slabs into scannable, actionable insights.

## Colors

The palette anchors on a warm terracotta-orange primary (`#A33802` for accessible text/buttons, `#DD622E` for chart fills and brand accents) against a linen-cream canvas (`#F2ECE6`) and pure white cards (`#FFFFFF`). Semantic status colors—emerald green for savings and safe slabs, warm amber for near-limit slab warnings, and muted crimson for crossed slabs—are reserved strictly for state and data communication.

```yaml
colors:
  terracotta: "#DD622E"
  terracotta-soft: "#FFEDE7"
  warm-amber: "#E2955F"
  warm-taupe: "#C9B6A2"
  espresso: "#623B30"
  canvas-cream: "#F2ECE6"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  danger: "#B91C1C"
  on-danger: "#FFFFFF"
  danger-container: "#FEE2E2"
  on-danger-container: "#7F1D1D"
  light:
    primary: "#A33802"
    on-primary: "#FFFFFF"
    primary-container: "#C4501D"
    on-primary-container: "#FFFBFF"
    secondary: "#8C4F1F"
    on-secondary: "#FFFFFF"
    secondary-container: "#FDAC74"
    on-secondary-container: "#773E0E"
    tertiary: "#006384"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#007EA6"
    on-tertiary-container: "#FBFCFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F2ECE6"
    on-background: "#050303"
    surface: "#F2ECE6"
    surface-dim: "#DFD9D3"
    surface-bright: "#FFF8F2"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F9F3ED"
    surface-container: "#F3EDE7"
    surface-container-high: "#EDE7E1"
    surface-container-highest: "#E7E1DC"
    on-surface: "#050303"
    surface-variant: "#FCDCD0"
    on-surface-variant: "#58423A"
    outline: "#8B7168"
    outline-variant: "#E2D9D0"
    inverse-surface: "#1D1B18"
    inverse-on-surface: "#F6F0EA"
    inverse-primary: "#FFB59A"
  dark:
    primary: "#FFB59A"
    on-primary: "#5A1B00"
    primary-container: "#E96B36"
    on-primary-container: "#3F1100"
    secondary: "#FFB786"
    on-secondary: "#502400"
    secondary-container: "#723A0A"
    on-secondary-container: "#F6A66F"
    tertiary: "#73D1FF"
    on-tertiary: "#003548"
    tertiary-container: "#1F9BCA"
    on-tertiary-container: "#002432"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#151310"
    on-background: "#E7E1DC"
    surface: "#151310"
    surface-dim: "#151310"
    surface-bright: "#3B3935"
    surface-container-lowest: "#100E0B"
    surface-container-low: "#1D1B18"
    surface-container: "#211F1C"
    surface-container-high: "#2C2A26"
    surface-container-highest: "#373431"
    on-surface: "#E7E1DC"
    surface-variant: "#58423A"
    on-surface-variant: "#DFC0B5"
    outline: "#A68B81"
    outline-variant: "#58423A"
    inverse-surface: "#E7E1DC"
    inverse-on-surface: "#32302C"
    inverse-primary: "#A63B04"
```

## Typography

A dual-sans system built for high-clarity financial and energy telemetry. **Alata** brings geometric warmth to dashboard titles and KPI figures, while **Instrument Sans** delivers crisp legibility across dense tables, navigation, and AI recommendations. **Source Code Pro** is used for tariff slab codes, kWh thresholds, and tabular reference numbers.

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alata"
    fontSize: 26px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alata"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop-first 1440px SaaS shell with a persistent 256px left sidebar and a fluid main workspace on a 12-column grid. All spacing follows a strict 4px/8px base rhythm, keeping generous 20px–24px breathing room inside cards and 20px gutters between dashboard widgets.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 20px
  gutter-xl: 24px
  section: 28px
  page-margin: 28px
```

## Elevation & Depth

Cards sit on a warm linen-cream background (`#F2ECE6`) using pure white surfaces (`#FFFFFF`), 1px low-contrast warm borders (`#E2D9D0`), and ultra-soft ambient shadows (`0 2px 10px rgba(5, 3, 3, 0.03)`) rather than heavy drop shadows or harsh outlines.

## Shapes

Generously rounded SaaS geometry with 20px outer card radii, 12px inner widget/banner radii, and pill-shaped (`9999px`) status badges and language switchers.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Subtle, responsive transitions on hover and tab switches. Nothing loops or bounces; interactive controls respond within 120ms.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Clear, reassuring, and household-friendly. Use sentence case for headings and labels, `tabular-nums` for all kWh and currency (`Rs.`) figures, and action-oriented verbs on buttons (`+ Upload New Bill`, `View Details`). Keep AI savings tips concrete with exact unit or rupee impact.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
