import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { PROFESSIONAL_SUBSCRIPTION_PLAN } from '@/lib/constants/marketplace';
import { formatCurrencyEur } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function AdminOverviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireRole(['admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const [
    usersRes,
    custRes,
    profRes,
    projRes,
    activeSubsRes,
    pendingVerifRes,
    pendingReportsRes,
  ] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'customer'),
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'professional'),
    supabase
      .from('projects')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'published')
      .is('deleted_at', null),
    supabase
      .from('subscriptions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'active'),
    supabase
      .from('professional_profiles')
      .select('id', { count: 'exact', head: true })
      .in('verification_status', ['pending', 'under_review']),
    supabase
      .from('reports')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
  ]);

  const activeSubs = activeSubsRes.count ?? 0;
  const grossMrr = activeSubs * PROFESSIONAL_SUBSCRIPTION_PLAN.priceEur;

  const metrics = [
    {
      label: isFr ? 'Utilisateurs inscrits' : 'Total users',
      value: usersRes.count ?? 0,
    },
    {
      label: isFr ? 'Clients' : 'Customers',
      value: custRes.count ?? 0,
    },
    {
      label: isFr ? 'Professionnels' : 'Professionals',
      value: profRes.count ?? 0,
    },
    {
      label: isFr ? 'Projets publiés' : 'Published projects',
      value: projRes.count ?? 0,
    },
    {
      label: isFr ? 'Abonnements actifs (35 €)' : 'Active subscriptions (€35)',
      value: activeSubs,
    },
    {
      label: isFr ? 'MRR brut mensuel' : 'Gross MRR',
      value: formatCurrencyEur(grossMrr, locale),
    },
    {
      label: isFr ? 'Vérifications en attente' : 'Pending verifications',
      value: pendingVerifRes.count ?? 0,
    },
    {
      label: isFr ? 'Signalements en attente' : 'Pending reports',
      value: pendingReportsRes.count ?? 0,
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Tableau de bord Administrateur' : 'Admin Overview'}
      </h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <Card key={m.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wide text-charcoal-muted">
                {m.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-display text-2xl font-bold text-navy">{m.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
