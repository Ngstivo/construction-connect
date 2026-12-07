import { getTranslations } from 'next-intl/server';
import { requireRole } from '@/lib/permissions/roles';
import { DashboardShell, type DashboardNavItem } from '@/components/layout/DashboardShell';

export default async function CustomerLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['customer', 'admin'], locale);
  const t = await getTranslations('customer');

  const navItems: DashboardNavItem[] = [
    { href: '/customer', label: t('navOverview') },
    { href: '/customer/projects', label: t('navProjects') },
    { href: '/customer/projects/new', label: t('navNewProject') },
    { href: '/customer/responses', label: t('navResponses') },
    { href: '/customer/messages', label: t('navMessages') },
    { href: '/customer/saved', label: t('navSaved') },
    { href: '/customer/notifications', label: t('navNotifications') },
    { href: '/customer/settings', label: t('navSettings') },
  ];

  return (
    <DashboardShell
      title={t('welcome')}
      subtitle={`${ctx.profile.first_name} ${ctx.profile.last_name}`.trim()}
      navItems={navItems}
      userEmail={ctx.email}
    >
      {children}
    </DashboardShell>
  );
}
