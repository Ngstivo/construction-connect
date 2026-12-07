'use client';

import { useState } from 'react';
import { Link, usePathname } from '@/lib/i18n/routing';
import { Button } from '@/components/ui/button';
import { HardHat, LogOut, Menu, X } from 'lucide-react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';

export interface DashboardNavItem {
  href: string;
  label: string;
  badge?: string | number;
}

interface DashboardShellProps {
  title: string;
  subtitle?: string;
  navItems: DashboardNavItem[];
  userEmail: string;
  children: React.ReactNode;
}

export function DashboardShell({
  title,
  subtitle,
  navItems,
  userEmail,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleSignOut() {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push(`/${locale}/login`);
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white px-4 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="rounded-lg border border-border p-2 text-navy lg:hidden"
            onClick={() => setSidebarOpen((p) => !p)}
            aria-label="Toggle dashboard navigation"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link href="/" className="flex items-center gap-2 font-display font-bold text-navy">
            <HardHat className="h-5 w-5 text-terracotta" />
            <span className="hidden sm:inline">Construction Connect</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-charcoal-muted sm:inline">{userEmail}</span>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">
              {locale === 'fr' ? 'Déconnexion' : 'Sign out'}
            </span>
          </Button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px]">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'fixed inset-y-16 left-0 z-30 block w-64 bg-white shadow-elevated' : 'hidden'
          } w-64 shrink-0 border-r border-border bg-white/80 p-4 lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)] lg:overflow-y-auto`}
        >
          <div className="mb-4 px-2">
            <p className="font-display text-sm font-bold text-navy">{title}</p>
            {subtitle && (
              <p className="mt-0.5 text-xs text-charcoal-muted">{subtitle}</p>
            )}
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-navy text-white'
                      : 'text-charcoal-muted hover:bg-cream-100 hover:text-navy'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        active ? 'bg-white/20 text-white' : 'bg-terracotta-50 text-terracotta-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
