# BillSense — AI-Powered Electricity Bill & Tariff Slab Analyzer
### Full-Stack Capstone Project Report

| Field | Details |
| :--- | :--- |
| **Project Title** | BillSense — AI-Powered Electricity Bill & Tariff Slab Analyzer |
| **Student Name** | `[Your Name]` |
| **Roll / Registration No.** | `[Your Roll Number]` |
| **Course / Subject** | `[Course Name]` |
| **Instructor / Supervisor** | `[Sir's Name]` |
| **Tech Stack** | Next.js 14 (App Router), React 18, Tailwind CSS, Recharts, MongoDB Atlas, Mongoose, Google Gemini AI, Google OAuth 2.0, Zod, JWT (`jose`), `bcryptjs` |
| **Deployment Target** | Vercel (Serverless Full-Stack) |
| **Submission Date** | December 2026 |

---

## 1. Executive Summary & Problem Statement

Household electricity consumers in Pakistan (served by DISCOs including LESCO, MEPCO, K-Electric, IESCO, GEPCO, FESCO, PESCO, HESCO, QESCO, SEPCO, and TESCO) face a steep financial cliff at the **200 kWh Protected Domestic Tariff Slab** threshold. Staying at or below 200 units keeps a household within Protected domestic rates (~Rs. 22.90/kWh), whereas consuming even 1 extra unit (201+ kWh) pushes the household into Non-Protected rates (~Rs. 34.26+/kWh), adding over **Rs. 2,140+** in unexpected monthly charges.

Most families only realize they crossed the 200-unit ceiling after the bill arrives, and utility statements are dense, technical, and difficult to translate into concrete daily appliance adjustments.

**BillSense** solves this by combining **Google Gemini Vision & Reasoning AI**, **deterministic tariff slab analytics**, **multi-month historical tracking**, **bilingual English & Urdu (اردو) explanations**, and **role-based household & admin management** in a single production-ready, Vercel-deployable Next.js 14 web application.

---

## 2. Requirements Compliance Matrix

| # | Requirement Area | Specification | Implementation | Status |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Framework & UI** | Next.js App Router + Tailwind CSS + Recharts + Stitch assets preserved | `app/`, `tailwind.config.js`, `components/UsageChart.jsx`, `public/images/billsense-logo.png` | Complete |
| 2 | **Database** | MongoDB Atlas with Mongoose cached serverless connection | `lib/db.js`, `models/User.js`, `models/Bill.js` | Complete |
| 3 | **Authentication** | Custom JWT HTTP-only cookie + `bcryptjs` + Google OAuth 2.0 + `ADMIN_EMAIL` auto-role | `lib/auth.js`, `/api/auth/register`, `/login`, `/logout`, `/me`, `/google`, `/google/callback`, `middleware.js` | Complete |
| 4 | **Validation** | Zod schemas for all API payloads & AI JSON outputs | `lib/validators.js` (+ JPG/PNG magic-byte verification) | Complete |
| 5 | **Isolated AI Layer** | Gemini API isolated in `lib/ai.js`; prompts separated in `lib/prompts.js` | `lib/ai.js`, `lib/prompts.js` (`@google/genai`) | Complete |
| 6 | **Level 3 AI Pipeline** | Strict 7-step server-side pipeline (`POST /api/bills/analyze`) with 20/day limit & 502 guard | `app/api/bills/analyze/route.js` | Complete |
| 7 | **Tariff Slab Logic** | `Safe` (<170), `Near Limit` (170–200), `Crossed` (>200) & units left before 200 | `lib/tariff.js`, `components/SlabGauge.jsx`, `components/StatusBadge.jsx` | Complete |
| 8 | **Bilingual Support** | `EN | اردو` switcher across UI & AI appliance plan output | `lib/i18n.js`, `components/AppShell.jsx`, `app/settings/page.jsx` | Complete |
| 9 | **Pages & CRUD** | `/`, `/register`, `/login`, `/dashboard`, `/upload`, `/history`, `/settings`, `/admin` | All 8 App Router pages with owner-scoped `{ _id, userId }` queries | Complete |
| 10 | **Admin Panel & RBAC** | Protected `/admin` & `/api/admin/*`, platform stats, user role toggle & delete | `middleware.js`, `/api/admin/stats`, `/api/admin/users`, `app/admin/page.jsx` | Complete |
| 11 | **Quality & Verification** | Responsive 1440px/360px, skeletons, empty states, error banners, lint & build pass | `npm run lint` (0 errors) & `npm run build` (15/15 routes compiled) | Complete |

---

## 3. System Architecture & Tech Stack

BillSense follows a modular, serverless-first full-stack architecture designed for zero-config Vercel deployment:

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         Client Layer (Browser)                            │
│  Landing (/) · Auth (/login, /register) · Household (/dashboard, /upload, │
│  /history, /settings) · Admin (/admin) — Tailwind CSS + Recharts + EN/اردو │
└───────────────────────────────────┬───────────────────────────────────────┘
                                    │ HTTPS + HTTP-Only JWT Cookie
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                     Edge Middleware (middleware.js)                       │
│  Verifies HS256 JWT (jose) · Protects /dashboard, /upload, /history,      │
│  /settings · Enforces admin role on /admin & /api/admin/* (403/Redirect)  │
└───────────────────────────────────┬───────────────────────────────────────┘
                                    │
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                 Next.js 14 App Router API Route Handlers                  │
│  Auth & Google OAuth · 7-Step AI Pipeline · Owner-Scoped Bill CRUD ·      │
│  Household Settings · Admin Stats & User Management (Zod Validated)       │
└───────────────┬───────────────────────────────────────────┬───────────────┘
                │                                           │
                ▼                                           ▼
┌──────────────────────────────────┐       ┌────────────────────────────────┐
│   Isolated AI Layer (lib/ai.js)  │       │  Data Layer (lib/db.js)        │
│   Google Gemini Vision/Reasoning │       │  MongoDB Atlas + Mongoose      │
│   + lib/prompts.js + Zod Verify  │       │  Cached Serverless Connection  │
└──────────────────────────────────┘       └────────────────────────────────┘
```

### Folder Organization
- `app/` — App Router pages (`/`, `/login`, `/register`, `/dashboard`, `/upload`, `/history`, `/settings`, `/admin`) and API route handlers (`app/api/**`).
- `components/` — Reusable UI & visualization components (`AppShell`, `SlabGauge`, `UsageChart`, `AppliancePlanCard`, `BillDetailModal`, `FeedbackWidget`, `GoogleSignInButton`, `StatusBadge`, `ErrorBanner`, `Skeletons`, `BrandLogo`).
- `lib/` — Isolated backend logic (`db.js`, `auth.js`, `ai.js`, `prompts.js`, `validators.js`, `tariff.js`, `i18n.js`).
- `models/` — Mongoose schemas (`User.js`, `Bill.js`).
- `public/images/` — Preserved BillSense brand logo asset (`billsense-logo.png`).
- `middleware.js` — Edge JWT & RBAC protection layer.

---

## 4. Core Level 3 AI Pipeline (`POST /api/bills/analyze`)

Every uploaded electricity bill passes through a strict **7-step server-side pipeline**:

1. **Auth & Rate Limit:** Validates the HTTP-only JWT session cookie and queries MongoDB for the user's analyses since `00:00 UTC`. Enforces a strict **20 AI analyses/day per user** quota, returning `429 Too Many Requests` with `X-RateLimit-Remaining: 0` if exceeded.
2. **Input Validation:** Supports `multipart/form-data` (JPG/PNG images up to **5 MB**) and `application/json` (manual/OCR text fallback). Image uploads undergo MIME-type checking, byte-size enforcement, and **magic-byte signature verification** (`0xFF 0xD8 0xFF` for JPEG; `0x89 0x50 0x4E 0x47` for PNG) to reject renamed non-image files with clear `400` errors.
3. **Context Preparation:** Fetches the user's **previous 3 bills** from MongoDB along with their saved home appliances (`Inverter AC`, `Electric Iron`, `Water Pump`, `Refrigerator`, etc.), default DISCO provider, and language preference (`en` or `ur`).
4. **AI Vision + Reasoning Call (`lib/ai.js` + `lib/prompts.js`):** Invokes Google Gemini (`@google/genai`) with structured JSON output mode to extract `billingMonth`, `provider`, `unitsConsumed`, `totalAmount`, `peakUnits`, and `offPeakUnits`; evaluate the 200-unit protected threshold; compare against previous bills; and generate a localized `appliancePlan` array (`appliance`, `action`, `estimatedKwhSaved`, `estimatedRsSaved`) in English or Urdu.
5. **Strict Zod Verification & Deterministic Normalization:** Validates the parsed JSON output against `aiAnalysisOutputSchema`. Any malformed JSON, schema violation, or upstream API failure is caught cleanly and returned as an HTTP **`502 Bad Gateway`** with a user-friendly error message. Deterministic slab math (`lib/tariff.js`) guarantees exact `slabStatus` (`Safe` < 170, `Near Limit` 170–200, `Crossed` > 200) and `unitsRemainingBefore200`.
6. **Persistent Storage:** Saves the verified bill record, AI breakdown, `aiModel`, `analysisLanguage`, `inputType`, and timestamps to MongoDB Atlas tied strictly to `userId`.
7. **Structured Presentation:** Returns `201 Created` with structured JSON + updated daily quota so the UI immediately renders KPI cards, the 200-unit Slab Gauge, the AI Appliance Savings Plan, and the `"Was this accurate?"` feedback widget.

---

## 5. Database Design & Schemas (MongoDB Atlas + Mongoose)

### `User` Collection (`models/User.js`)
| Field | Type | Constraints / Default | Purpose |
| :--- | :--- | :--- | :--- |
| `name` | `String` | Required, max 80 | Display name |
| `email` | `String` | Required, Unique, Lowercase, Indexed | Login identifier |
| `passwordHash` | `String` | Optional (`select: false`) | `bcryptjs` hash (12 rounds); optional for Google OAuth accounts |
| `role` | `String` | Enum: `['user', 'admin']`, default `'user'` | Role-based access control |
| `googleId` | `String` | Sparse, Indexed | Google OpenID `sub` identifier |
| `provider`, `city`, `meterNumber` | `String` | Defaults: `'LESCO'`, `'Lahore'`, `''` | Household utility profile |
| `language` | `String` | Enum: `['en', 'ur']`, default `'en'` | Bilingual UI & AI output language |
| `appliances` | `[String]` | Default 6 household appliances | Context for AI savings plan |

### `Bill` Collection (`models/Bill.js`)
- Indexed on `{ userId: 1, createdAt: -1 }` and `{ userId: 1, slabStatus: 1 }` for fast per-user history queries and daily rate-limit counts.
- Stores `userId` (ObjectId ref `User`), `billingMonth`, `provider`, `unitsConsumed`, `totalAmount`, `peakUnits`, `offPeakUnits`, `slabStatus`, `unitsRemainingBefore200`, `summary`, `slabWarning`, embedded `historyComparison`, `appliancePlan[]`, `aiModel`, `analysisLanguage`, `inputType`, editable `notes`, and `feedback` (`{ accurate, comment, submittedAt }`).
- **Strict Tenant Isolation:** Every single read, update, feedback, and delete query enforces `{ _id: id, userId: session.id }`.

---

## 6. Authentication, Google OAuth 2.0 & RBAC

1. **Email & Password Auth:** Passwords hashed with `bcryptjs` (cost 12). Sessions issued as HS256 JWT tokens (`jose`) in HTTP-only, `SameSite=Lax`, `Secure` (in production) cookies (`billsense_session`, 7-day expiry) carrying `{ sub, email, name, role }`.
2. **Continue with Google (`GET /api/auth/google` & `/api/auth/google/callback`):**
   - Generates a cryptographic CSRF `state` token stored in an HTTP-only 10-minute cookie (`billsense_oauth_state`).
   - Redirects to Google OAuth 2.0 consent screen with `openid email profile` scopes and callback `${NEXT_PUBLIC_APP_URL}/api/auth/google/callback`.
   - Exchanges the authorization code for tokens, fetches verified Google profile (`sub`, `email`, `name`), finds or creates the MongoDB user, issues the exact same `billsense_session` JWT cookie, and redirects admins to `/admin` and standard users to `/dashboard`.
3. **Automatic `ADMIN_EMAIL` Promotion:** Any account registering or signing in (via Email or Google) whose email matches `process.env.ADMIN_EMAIL` (case-insensitive) is automatically assigned `role: 'admin'`.
4. **Dual-Layer Admin Protection:** Both Edge `middleware.js` (checking JWT `role`) and `/api/admin/*` route handlers (re-verifying live MongoDB `role`) block non-admin users with HTTP `403 Forbidden` (API) or redirect to `/dashboard` (page).

---

## 7. Complete API Reference

| Method & Endpoint | Access | Description |
| :--- | :--- | :--- |
| `POST /api/auth/register` | Public | Zod-validated signup, bcryptjs hash, `ADMIN_EMAIL` check, sets JWT cookie |
| `POST /api/auth/login` | Public | Email/password login, role sync, sets JWT cookie |
| `POST /api/auth/logout` | Authenticated | Clears HTTP-only session cookie |
| `GET /api/auth/me` | Authenticated | Returns current user profile (`role` included) & daily AI quota |
| `GET /api/auth/google` | Public | Initiates Google OAuth 2.0 flow with CSRF state cookie |
| `GET /api/auth/google/callback` | Public | Completes OAuth, creates/links MongoDB user, sets JWT cookie & redirects |
| `POST /api/bills/analyze` | Authenticated | Strict 7-step Level 3 Gemini AI bill analysis pipeline (20/day limit) |
| `GET /api/bills` | Authenticated | Searchable, filterable, paginated user bills + 6-month trend + alert count |
| `GET / PATCH / DELETE /api/bills/[id]` | Owner Only | View detail, edit notes, or delete bill enforcing `{ _id, userId }` |
| `POST /api/bills/[id]/feedback` | Owner Only | Saves `"Was this accurate?"` feedback (`accurate`, `comment`) |
| `GET / PATCH /api/settings` | Authenticated | Reads/updates profile, `en`/`ur` language, and saved appliances |
| `GET /api/admin/stats` | Admin Only | Total users, total bills, Protected vs Unprotected counts, recent 15 bills |
| `GET / PATCH / DELETE /api/admin/users` | Admin Only | List/search users with bill counts, toggle role, or delete user & bills |

---

## 8. UI/UX Design System & Live Application Screens

BillSense implements the **Warm Editorial SaaS** design system (`billsense_design_system.md`), pairing a soft linen-cream canvas (`#F2ECE6`), crisp white cards (`#FFFFFF`), terracotta brand accents (`#A33802` / `#DD622E`), semantic slab badges (emerald `#15803D`, amber `#B45309`, crimson `#B91C1C`), and responsive layouts tested across `1440px` desktop and `360px` mobile viewports.

- **Landing Page (`/`):** Clear 10-second value proposition, 200 kWh sample slab card, Sign In / Get Started CTAs (automatically switching to **Go to Dashboard** or **Admin Panel** when signed in).
- **Login & Register (`/login`, `/register`):** Clean email forms paired with **Continue with Google**, validation feedback, and role-aware redirects.
- **Dashboard (`/dashboard`):** 4 KPI cards, 200-unit semi-circular Slab Gauge, 6-month Recharts Bar + Trend Line chart with 200 kWh dashed cap, AI Appliance Savings Plan card, live `EN | اردو` switcher, and Recent Bills table.
- **Upload (`/upload`):** Drag-and-drop JPG/PNG preview + Manual/OCR Text Fallback tab, step-by-step AI progress indicator, instant breakdown, and `"Was this accurate?"` feedback widget.
- **History (`/history`):** Debounced search, slab & provider filters, pagination, inline & modal note editing, and deletion with confirmation.
- **Settings (`/settings`):** Household meter profile, English/Urdu preference selector, interactive saved appliances manager, and daily AI quota display.
- **Admin Panel (`/admin`):** 4 platform KPIs, Protected vs Unprotected distribution bar, searchable User Management table (role toggle & delete with self-protection), and platform-wide Recent Analyzed Bills table.

---

## 9. Security, Testing & Build Verification

- **Security Hardening:** Secrets isolated in environment variables (`.env.example` committed, `.env.local` gitignored); HTTP-only JWT cookies; CSRF state verification on Google OAuth; magic-byte file verification; strict Zod parsing for both HTTP inputs and Gemini JSON outputs; MongoDB ownership enforcement (`{ _id, userId }`); admin self-demotion/self-deletion guards.
- **ESLint Verification:** `npm run lint` passed with **0 warnings and 0 errors**.
- **Production Build Verification:** `npm run build` compiled all **15 routes** (8 pages + 13 API handlers + Edge Middleware) cleanly with zero errors.

---

## 10. Environment Configuration & Vercel Deployment

All secrets are configured via environment variables (see `.env.example`):

| Variable | Purpose |
| :--- | :--- |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `AUTH_SECRET` | 32+ character HS256 JWT signing secret |
| `AI_API_KEY` | Google Gemini API key |
| `AI_MODEL` | Gemini vision/reasoning model (e.g., `gemini-2.5-flash`) |
| `ADMIN_EMAIL` | Email automatically promoted to `role: 'admin'` |
| `NEXT_PUBLIC_APP_URL` | Base app URL for Google OAuth callback |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 Client Secret |

**Vercel Deployment:** Import the repository in Vercel, configure the 8 environment variables above, register `<your-vercel-domain>/api/auth/google/callback` in Google Cloud Console, and deploy.

---

## 11. Conclusion & Future Enhancements

BillSense successfully delivers an end-to-end, AI-powered household energy analytics platform tailored for Pakistani domestic electricity tariffs. Future enhancements can include automated SMS/WhatsApp mid-month slab alerts, PDF utility bill parsing, solar net-metering export tracking, and per-appliance smart plug telemetry integration.
