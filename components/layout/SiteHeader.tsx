'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, usePathname } from '@/lib/i18n/routing';
import { Button } from '@/components/ui/button';
import { HardHat, Menu, X, Globe, LayoutDashboard } from 'lucide-react';
import type { UserRole } from '@/types/database';

interface SiteHeaderProps {
  user?: {
    id: string;
    role: UserRole;
    firstName?: string;
  } | null;
}

export function SiteHeader({ user }: SiteHeaderProps) {
  const t = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const otherLocale = locale === 'fr' ? 'en' : 'fr';
  const dashboardHref =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'professional'
        ? '/professional'
        : '/customer';

  const navLinks = [
    { href: '/professionals', label: t('professionals') },
    { href: '/projects', label: t('projects') },
    { href: '/categories', label: t('categories') },
    { href: '/how-it-works', label: t('howItWorks') },
    { href: '/pricing', label: t('pricing') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-display text-lg font-bold text-navy"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-white">
            <HardHat className="h-5 w-5 text-terracotta" />
          </span>
          <span>Construction Connect</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors hover:text-terracotta ${
                pathname === item.href ? 'text-navy font-semibold' : 'text-charcoal-muted'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href={pathname || '/'}
            locale={otherLocale}
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-semibold text-navy hover:bg-cream-100"
            aria-label={locale === 'fr' ? 'Switch to English' : 'Passer en français'}
          >
            <Globe className="h-3.5 w-3.5" />
            {otherLocale.toUpperCase()}
          </Link>

          {user ? (
            <Button asChild variant="default" size="sm">
              <Link href={dashboardHref}>
                <LayoutDashboard className="h-4 w-4" />
                {t('dashboard')}
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">{t('login')}</Link>
              </Button>
              <Button asChild variant="secondary" size="sm">
                <Link href="/register">{t('register')}</Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-navy lg:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-navy hover:bg-cream-100"
              >
                {item.label}
              </Link>
            ))}
            <div className="my-1 border-t border-border" />
            <div className="flex items-center justify-between px-3 py-1">
              <Link
                href={pathname || '/'}
                locale={otherLocale}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy"
              >
                <Globe className="h-4 w-4" />
                {otherLocale === 'en' ? 'English' : 'Français'}
              </Link>
            </div>
            {user ? (
              <Button asChild variant="default" className="w-full">
                <Link href={dashboardHref} onClick={() => setMobileOpen(false)}>
                  {t('dashboard')}
                </Link>
              </Button>
            ) : (
              <div className="flex flex-col gap-2">
                <Button asChild variant="outline" className="w-full">
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    {t('login')}
                  </Link>
                </Button>
                <Button asChild variant="secondary" className="w-full">
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    {t('register')}
                  </Link>
                </Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
