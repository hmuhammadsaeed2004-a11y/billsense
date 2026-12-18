# BillSense — AI Electricity Bill & Tariff Slab Analyzer

BillSense is a production-ready, Vercel-deployable full-stack Next.js (App Router) application that helps households analyze electricity bills with Google Gemini Vision, monitor the **200 kWh Protected Domestic Tariff Slab**, track 6-month usage trends, and receive personalized bilingual (**English & اردو**) appliance savings plans.

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18, Tailwind CSS
- **Charts:** Recharts (`ComposedChart` with 200 kWh threshold cap)
- **Database:** MongoDB Atlas with Mongoose (cached serverless connection in `lib/db.js`)
- **Authentication:** Custom JWT (`jose`) HTTP-only cookie sessions with `bcryptjs` password hashing (`lib/auth.js`) and Edge route protection (`middleware.js`)
- **Validation:** `zod` for all API request bodies and AI structured JSON outputs (`lib/validators.js`)
- **AI Provider:** Google Gemini API (`@google/genai`) isolated in `lib/ai.js` with separated prompt templates in `lib/prompts.js`

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/billsense?retryWrites=true&w=majority
AUTH_SECRET=your-32-character-random-secret
AI_API_KEY=your-google-gemini-api-key
AI_MODEL=gemini-3.5-flash-lite
ADMIN_EMAIL=admin@billsense.app
NEXT_PUBLIC_APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Core 7-Step AI Pipeline (`POST /api/bills/analyze`)

1. **Auth & Rate Limit:** Verifies session cookie and enforces 20 AI analyses/day per user.
2. **Validate:** Accepts JPG/PNG bill images up to 5 MB (MIME + magic-byte validation) or manual/OCR text fallback.
3. **Prepare:** Fetches the user's previous 3 bills, saved home appliances, and language preference (`en` | `ur`).
4. **AI Vision + Reasoning:** Calls Gemini (`lib/ai.js` + `lib/prompts.js`) to extract billing fields, classify tariff slab (`Safe` < 170 kWh, `Near Limit` 170–200 kWh, `Crossed` > 200 kWh), compare against prior bills, and generate a structured `appliancePlan`.
5. **Verify:** Validates AI output against `aiAnalysisOutputSchema` (Zod), returning a graceful HTTP 502 on malformed JSON or upstream failures.
6. **Store:** Saves the verified analysis, model name, and timestamp to MongoDB tied to `userId`.
7. **Present:** Returns structured JSON rendered across Dashboard KPIs, Slab Gauge, Recharts trend graph, and History.

## Deploy on Vercel

1. Push this repository to GitHub.
2. Import into Vercel and add `MONGODB_URI`, `AUTH_SECRET`, `AI_API_KEY`, and `AI_MODEL` under **Project Settings → Environment Variables**.
3. Deploy — Next.js App Router, Edge Middleware, and serverless Mongoose pooling work out of the box.
