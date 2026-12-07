import { getTranslations } from 'next-intl/server';
import { requireRole } from '@/lib/permissions/roles';
import { DashboardShell, type DashboardNavItem } from '@/components/layout/DashboardShell';

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['admin'], locale);
  const t = await getTranslations('admin');

  const navItems: DashboardNavItem[] = [
    { href: '/admin', label: t('navOverview') },
    { href: '/admin/users', label: t('navUsers') },
    { href: '/admin/projects', label: t('navProjects') },
    { href: '/admin/verifications', label: t('navVerifications') },
    { href: '/admin/reports', label: t('navReports') },
    { href: '/admin/reviews', label: t('navReviews') },
    { href: '/admin/subscriptions', label: t('navSubscriptions') },
    { href: '/admin/audit', label: t('navAudit') },
  ];

  return (
    <DashboardShell
      title="Administration"
      subtitle="Construction Connect"
      navItems={navItems}
      userEmail={ctx.email}
    >
      {children}
    </DashboardShell>
  );
}
