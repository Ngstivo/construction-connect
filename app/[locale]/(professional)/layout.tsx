import { getTranslations } from 'next-intl/server';
import { requireRole } from '@/lib/permissions/roles';
import { DashboardShell, type DashboardNavItem } from '@/components/layout/DashboardShell';

export default async function ProfessionalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['professional', 'admin'], locale);
  const t = await getTranslations('professional');

  const navItems: DashboardNavItem[] = [
    { href: '/professional', label: t('navOverview') },
    { href: '/professional/profile', label: t('navProfile') },
    { href: '/professional/services', label: t('navServices') },
    { href: '/professional/portfolio', label: t('navPortfolio') },
    { href: '/professional/projects', label: t('navProjects') },
    { href: '/professional/responses', label: t('navResponses') },
    { href: '/professional/messages', label: t('navMessages') },
    { href: '/professional/availability', label: t('navAvailability') },
    { href: '/professional/verification', label: t('navVerification') },
    { href: '/professional/subscription', label: t('navSubscription') },
    { href: '/professional/notifications', label: t('navNotifications') },
    { href: '/professional/settings', label: t('navSettings') },
  ];

  return (
    <DashboardShell
      title={t('welcome')}
      subtitle={
        ctx.professionalProfile?.business_name ||
        `${ctx.profile.first_name} ${ctx.profile.last_name}`.trim()
      }
      navItems={navItems}
      userEmail={ctx.email}
    >
      {children}
    </DashboardShell>
  );
}
