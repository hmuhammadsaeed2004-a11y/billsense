'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Upload,
  ReceiptText,
  Settings,
  LogOut,
  Plus,
  Menu,
  X,
  Bell,
  ShieldCheck,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { getTranslations } from '@/lib/i18n';

function getInitials(name = 'User') {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export default function AppShell({
  user,
  lang = 'en',
  onLanguageChange,
  alertCount = 0,
  title,
  subtitle,
  headerActions = null,
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const t = getTranslations(lang);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isAdmin = user?.role === 'admin';

  const navItems = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { href: '/upload', label: t.nav.upload, icon: Upload },
    { href: '/history', label: t.nav.history, icon: ReceiptText, badge: alertCount > 0 ? alertCount : null },
    { href: '/settings', label: t.nav.settings, icon: Settings },
    ...(isAdmin ? [{ href: '/admin', label: 'Admin Panel', icon: ShieldCheck }] : []),
  ];

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
    }
  }

  function renderSidebarContent(onNavigate = null) {
    return (
      <div className="flex flex-col justify-between h-full gap-6">
        <div className="flex flex-col gap-section">
          <div className="flex items-center justify-between px-1 pt-1">
            <BrandLogo href="/dashboard" subtitle={t.brandTagline} />
            {onNavigate && (
              <button
                type="button"
                onClick={onNavigate}
                aria-label="Close navigation menu"
                className="lg:hidden w-9 h-9 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-high flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <nav aria-label="Main Navigation" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate || undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                    active
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== null && item.badge !== undefined && (
                    <span
                      title="Near-limit or crossed bills"
                      className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full font-label text-label-sm tabular-nums ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Compact 200-unit slab helper card */}
          <div className="p-3.5 rounded-lg bg-terracotta-soft/70 border border-light-surface-variant">
            <div className="flex items-center gap-2 text-light-primary font-label text-label-md mb-1">
              <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>200 kWh Protected Cap</span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
              Staying under 200 units keeps your household on lower Protected domestic rates.
            </p>
          </div>
        </div>

        {/* Bottom User Profile Card */}
        <div className="pt-gutter-md border-t border-light-outline-variant">
          <div className="flex items-center justify-between gap-2.5 p-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-terracotta-soft text-light-primary font-label text-label-md flex items-center justify-center shrink-0">
                {getInitials(user?.name || 'BS')}
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-title text-title-md text-light-on-surface truncate">
                    {user?.name || 'Household User'}
                  </span>
                  {isAdmin && (
                    <span className="px-1.5 py-0.5 rounded-full bg-terracotta-soft text-light-primary font-label text-[10px] leading-none uppercase tracking-wide shrink-0">
                      Admin
                    </span>
                  )}
                </div>
                <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {[user?.provider || 'LESCO', user?.city || 'Pakistan'].filter(Boolean).join(' · ')}
                </span>
              </div>
            </div>
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              aria-label={t.nav.logout}
              title={t.nav.logout}
              className="inline-flex items-center justify-center w-8 h-8 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-light-surface">
      {/* Desktop Left Sidebar (256px) */}
      <aside className="hidden lg:flex w-64 shrink-0 min-h-screen bg-light-surface-container-low border-r border-light-outline-variant flex-col p-gutter-lg sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-light-on-background/45"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-light-surface-container-low border-r border-light-outline-variant p-gutter-lg h-full overflow-y-auto shadow-2xl">
            {renderSidebarContent(() => setMobileMenuOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="px-4 sm:px-page-margin py-gutter-md sm:py-gutter-lg border-b border-light-outline-variant bg-light-surface flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex flex-col gap-0.5 min-w-0">
              <h1
                className={`font-headline text-headline-md sm:text-headline-lg text-light-on-surface truncate ${
                  lang === 'ur' ? 'font-urdu' : ''
                }`}
              >
                {title}
              </h1>
              {subtitle && (
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {headerActions}

            {/* Language Switcher: EN | اردو */}
            {onLanguageChange && (
              <div
                role="group"
                aria-label="Language switcher"
                className="inline-flex items-center p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant"
              >
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change ${
                    lang === 'en'
                      ? 'bg-light-inverse-surface text-light-inverse-on-surface'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('ur')}
                  className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change ${
                    lang === 'ur'
                      ? 'bg-light-inverse-surface text-light-inverse-on-surface'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  اردو
                </button>
              </div>
            )}

            {/* Primary CTA: + Upload New Bill */}
            {pathname !== '/upload' && (
              <Link
                href="/upload"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t.dashboard.uploadCta}</span>
              </Link>
            )}
          </div>
        </header>

        {/* Page Body */}
        <main className="p-4 sm:p-page-margin flex-1 flex flex-col gap-gutter-xl max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
