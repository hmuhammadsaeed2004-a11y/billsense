import Link from 'next/link';
import {
  ArrowRight,
  Zap,
  ShieldCheck,
  Sparkles,
  Languages,
  BarChart3,
  Upload,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const FEATURES = [
  {
    icon: Upload,
    title: 'Snap a Photo or Paste Text',
    description:
      'Upload any LESCO, MEPCO, K-Electric, IESCO, or GEPCO electricity bill photo (JPG/PNG) or paste meter details. Gemini Vision extracts units, peak/off-peak split, and total PKR automatically.',
  },
  {
    icon: ShieldCheck,
    title: '200-Unit Protected Slab Guard',
    description:
      'Crossing 200 kWh pushes households out of the Protected domestic tariff and spikes unit rates. BillSense flags Safe (<170), Near Limit (170–200), and Crossed (>200) slabs immediately.',
  },
  {
    icon: Sparkles,
    title: 'History-Aware AI Savings Plan',
    description:
      'Using your last 3 bills and your saved home appliances (AC, Iron, Water Pump, Fridge), BillSense builds a concrete action plan with exact kWh and Rupee savings.',
  },
  {
    icon: Languages,
    title: 'Bilingual English & اردو Insights',
    description:
      'Switch effortlessly between English and natural Pakistani Urdu so every family member can read slab alerts and appliance tips clearly.',
  },
];

const PROVIDERS = ['LESCO', 'MEPCO', 'K-Electric', 'IESCO', 'GEPCO', 'FESCO', 'PESCO', 'HESCO'];

export default async function LandingPage() {
  const session = await getSessionUser();
  const isAdmin = session?.role === 'admin';
  const primaryAuthHref = isAdmin ? '/admin' : '/dashboard';
  const primaryAuthLabel = isAdmin ? 'Admin Panel' : 'Go to Dashboard';

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-page-margin py-4 flex items-center justify-between gap-4">
          <BrandLogo href="/" subtitle="AI Electricity & Tariff Analyzer" />

          <nav className="hidden md:flex items-center gap-6 font-label text-label-lg text-light-on-surface-variant">
            <a href="#features" className="hover:text-light-on-surface transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-light-on-surface transition-colors">
              How It Works
            </a>
            <a href="#slabs" className="hover:text-light-on-surface transition-colors">
              200-Unit Slab
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {session ? (
              <>
                {isAdmin && (
                  <Link
                    href="/dashboard"
                    className="hidden sm:inline-flex items-center px-4 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors"
                  >
                    Go to Dashboard
                  </Link>
                )}
                <Link
                  href={primaryAuthHref}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
                >
                  <span>{primaryAuthLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2.5 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 hidden sm:inline" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-[1280px] mx-auto px-4 sm:px-page-margin pt-10 sm:pt-16 pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy (10-second explanation) */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-terracotta-soft border border-light-surface-variant text-light-primary font-label text-label-md">
                <Zap className="w-4 h-4" aria-hidden="true" />
                <span>AI-Powered Household Electricity Bill &amp; Slab Analyzer</span>
              </div>

              <h1 className="font-headline text-[34px] sm:text-[48px] leading-[1.12] tracking-[-0.5px] text-light-on-surface">
                Stay under the{' '}
                <span className="text-light-primary">200-unit slab</span> and cut your monthly
                electricity bill.
              </h1>

              <p className="font-body text-[16px] sm:text-[18px] leading-relaxed text-light-on-surface-variant max-w-2xl">
                Upload a photo of your household electricity bill. In seconds, BillSense AI reads
                your units, warns you before you cross the Protected 200 kWh tariff cap, compares
                against past months, and generates a personalized appliance savings plan in{' '}
                <strong className="text-light-on-surface">English or اردو</strong>.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {session ? (
                  <>
                    <Link
                      href={primaryAuthHref}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors shadow-sm"
                    >
                      <span>{primaryAuthLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/upload"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors"
                    >
                      <span>Upload &amp; Analyze Bill</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors shadow-sm"
                    >
                      <span>Get Started</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors"
                    >
                      <span>Sign In</span>
                    </Link>
                  </>
                )}
              </div>

              {/* Supported Utilities Strip */}
              <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-2">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  Built for Pakistani Domestic Utility Tariffs
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {PROVIDERS.map((p) => (
                    <span
                      key={p}
                      className="px-2.5 py-1 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Interactive Preview Card (Matches Stitch Dashboard Aesthetic) */}
            <div className="lg:col-span-5">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 shadow-card flex flex-col gap-5">
                <div className="flex items-center justify-between gap-3 border-b border-light-outline-variant pb-4">
                  <div className="flex items-center gap-3">
                    <img
                      src="/images/billsense-logo.png"
                      alt="BillSense Emblem"
                      className="w-11 h-11 rounded-md border border-light-outline-variant bg-light-inverse-surface object-cover"
                    />
                    <div>
                      <p className="font-title text-title-md text-light-on-surface">
                        Sample AI Slab Analysis
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        LESCO · Domestic Protected Monitor
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                    Near Limit
                  </span>
                </div>

                {/* Preview KPIs */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
                    <span className="block font-body text-body-sm text-light-on-surface-variant">
                      Units Consumed
                    </span>
                    <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                      184 kWh
                    </span>
                  </div>
                  <div className="p-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
                    <span className="block font-body text-body-sm text-light-on-surface-variant">
                      Left Before 200
                    </span>
                    <span className="font-headline text-headline-lg text-light-primary tabular-nums">
                      16 kWh
                    </span>
                  </div>
                </div>

                {/* Preview Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between font-label text-label-md">
                    <span className="text-light-on-surface-variant">Protected Slab Usage</span>
                    <span className="text-light-primary tabular-nums">92% of 200 kWh</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden">
                    <div className="h-full rounded-full bg-terracotta w-[92%]" />
                  </div>
                </div>

                {/* Preview Alert */}
                <div className="flex items-start gap-2.5 p-3 rounded-md bg-warning-container border border-warm-amber text-on-warning-container">
                  <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                  <p className="font-body text-body-sm">
                    Crossing 200 kWh jumps your tariff from Rs. 22.90 to Rs. 34.26/kWh (+Rs. 2,140).
                  </p>
                </div>

                {/* Preview AI Tips */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-title text-body-md text-light-on-surface">
                      Set Inverter AC to 26°C after 11 PM
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                      Save 30 kWh
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-title text-body-md text-light-on-surface">
                      Shift Ironing off 6 PM – 10 PM peak
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                      Save Rs. 450
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="bg-light-surface-container-low border-y border-light-outline-variant py-14">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-page-margin">
            <div className="max-w-2xl mb-10">
              <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                Why Households Use BillSense
              </span>
              <h2 className="font-headline text-headline-lg sm:text-display-lg text-light-on-surface mt-1">
                Turn confusing utility bills into clear monthly savings.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <article
                    key={feat.title}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-card flex flex-col gap-3"
                  >
                    <span className="w-11 h-11 rounded-DEFAULT bg-terracotta-soft text-light-primary flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <h3 className="font-title text-title-lg text-light-on-surface">{feat.title}</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                      {feat.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 200-Unit Slab Explanation + How It Works */}
        <section id="how-it-works" className="max-w-[1280px] mx-auto px-4 sm:px-page-margin py-14">
          <div id="slabs" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 flex flex-col gap-3">
              <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                3-Step AI Pipeline
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                How BillSense protects your tariff slab every month
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Every upload runs through a verified AI extraction and slab-calculation pipeline
                linked to your personal bill history and saved home appliances.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              {[
                {
                  step: '01',
                  title: 'Upload Bill',
                  body: 'Drop a JPG/PNG bill photo or paste your bill units and amount.',
                },
                {
                  step: '02',
                  title: 'Slab & History Check',
                  body: 'Classify Safe, Near Limit, or Crossed vs your last 3 months.',
                },
                {
                  step: '03',
                  title: 'Act on Savings Plan',
                  body: 'Follow tailored AC, iron, and pump shifts in English or Urdu.',
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-card flex flex-col gap-2"
                >
                  <span className="font-mono text-mono-sm text-light-primary bg-terracotta-soft px-2 py-0.5 rounded-sm self-start">
                    STEP {s.step}
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">{s.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{s.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom CTA Card */}
          <div className="mt-12 rounded-xl bg-light-inverse-surface text-light-inverse-on-surface p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-light-inverse-primary font-label text-label-md">
                <BarChart3 className="w-4 h-4" />
                <span>Free for Households · Up to 20 AI Analyses / Day</span>
              </div>
              <h2 className="font-headline text-headline-lg">
                Ready to see how many kWh you have left before 200?
              </h2>
              <p className="font-body text-body-md text-warm-taupe">
                Create your BillSense account in 30 seconds and analyze your latest electricity bill.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={session ? primaryAuthHref : '/register'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-DEFAULT bg-terracotta text-white font-label text-label-lg hover:bg-light-primary-container transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{session ? primaryAuthLabel : 'Get Started Free'}</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-light-outline-variant bg-light-surface-container-low py-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-page-margin flex flex-wrap items-center justify-between gap-4">
          <BrandLogo href="/" subtitle="Household Electricity & Tariff Slab Analyzer" size="sm" />
          <p className="font-body text-body-sm text-light-on-surface-variant">
            © {new Date().getFullYear()} BillSense. Powered by Google Gemini Vision &amp; MongoDB Atlas.
          </p>
        </div>
      </footer>
    </div>
  );
}
