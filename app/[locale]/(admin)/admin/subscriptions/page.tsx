import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { PROFESSIONAL_SUBSCRIPTION_PLAN } from '@/lib/constants/marketplace';
import { formatCurrencyEur } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function AdminSubscriptionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireRole(['admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const { data: subs } = await supabase
    .from('subscriptions')
    .select('*, professional_profiles(business_name)')
    .order('updated_at', { ascending: false });

  const allSubs = subs ?? [];
  const activeCount = allSubs.filter((s) => s.status === 'active').length;
  const pastDueCount = allSubs.filter((s) => s.status === 'past_due').length;
  const canceledCount = allSubs.filter((s) => s.status === 'canceled').length;
  const grossMrr = activeCount * PROFESSIONAL_SUBSCRIPTION_PLAN.priceEur;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr
          ? 'Revenus & Abonnements (35 € / mois)'
          : 'Revenue & Subscriptions (€35 / month)'}
      </h1>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-charcoal-muted">
              {isFr ? 'Professionnels actifs' : 'Active paying pros'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold text-navy">{activeCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-charcoal-muted">
              {isFr ? 'MRR brut mensuel' : 'Gross Monthly MRR'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold text-emerald-700">
              {formatCurrencyEur(grossMrr, locale)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-charcoal-muted">
              {isFr ? 'Paiements en retard' : 'Past due'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold text-amber-700">
              {pastDueCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-charcoal-muted">
              {isFr ? 'Annulés' : 'Canceled'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold text-charcoal-muted">
              {canceledCount}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        {allSubs.map((sub) => (
          <Card key={sub.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-semibold text-navy">
                  {(sub.professional_profiles as { business_name?: string } | null)
                    ?.business_name ?? sub.professional_id}
                </p>
                <p className="text-xs text-charcoal-muted">
                  Stripe ID: {sub.stripe_subscription_id || '—'}
                </p>
              </div>
              <Badge
                variant={
                  sub.status === 'active'
                    ? 'success'
                    : sub.status === 'past_due'
                      ? 'danger'
                      : 'outline'
                }
              >
                {sub.status}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
