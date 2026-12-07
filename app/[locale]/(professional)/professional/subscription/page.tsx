import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { getProfessionalEntitlements } from '@/lib/permissions/entitlements';
import { SubscriptionBillingActions } from '@/components/dashboard/SubscriptionBillingActions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default async function ProfessionalSubscriptionPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const ctx = await requireRole(['professional', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();
  const prof = ctx.professionalProfile;

  const { data: subscription } = prof
    ? await supabase
        .from('subscriptions')
        .select('*')
        .eq('professional_id', prof.id)
        .maybeSingle()
    : { data: null };

  const entitlements = getProfessionalEntitlements(subscription ?? null);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">
          {isFr ? 'Abonnement & Facturation' : 'Subscription & Billing'}
        </h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          {isFr
            ? 'Formule unique Professionnel à 35 € / mois, sans paliers cachés.'
            : 'Single Professional subscription at EUR 35 / month with no hidden tiers.'}
        </p>
      </div>

      {sp.checkout === 'success' && (
        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="flex items-center gap-3 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            <span>
              {isFr
                ? 'Paiement reçu ! Votre abonnement est confirmé dès réception du webhook Stripe.'
                : 'Checkout completed! Your subscription status updates automatically once Stripe confirms the webhook.'}
            </span>
          </CardContent>
        </Card>
      )}

      {sp.checkout === 'canceled' && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="flex items-center gap-3 p-4 text-sm text-amber-900">
            <AlertCircle className="h-5 w-5 text-amber-700" />
            <span>
              {isFr
                ? 'Paiement annulé. Aucun montant n’a été débité.'
                : 'Checkout canceled. No charge was made.'}
            </span>
          </CardContent>
        </Card>
      )}

      {entitlements.isInGracePeriod && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="flex items-center gap-3 p-4 text-sm text-red-900">
            <AlertCircle className="h-5 w-5 text-red-700" />
            <span>
              {isFr
                ? 'Votre dernier prélèvement a échoué (période de grâce de 3 jours). Mettez à jour votre carte via le portail Stripe.'
                : 'Your last payment failed (3-day grace period). Please update your payment method in the Stripe portal.'}
            </span>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle>
              {isFr ? 'Abonnement Professionnel — 35 € / mois' : 'Professional Plan — €35 / month'}
            </CardTitle>
          </div>
          <Badge
            variant={
              entitlements.hasActiveSubscription
                ? 'success'
                : entitlements.status === 'past_due'
                  ? 'danger'
                  : 'outline'
            }
          >
            {entitlements.status}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-5">
          {subscription?.current_period_end && (
            <p className="text-sm text-charcoal-muted">
              {entitlements.cancelAtPeriodEnd
                ? isFr
                  ? `Renouvellement annulé. Accès actif jusqu’au ${new Date(
                      subscription.current_period_end
                    ).toLocaleDateString(locale)}.`
                  : `Renewal canceled. Access remains active until ${new Date(
                      subscription.current_period_end
                    ).toLocaleDateString(locale)}.`
                : isFr
                  ? `Prochain renouvellement : ${new Date(
                      subscription.current_period_end
                    ).toLocaleDateString(locale)}.`
                  : `Next renewal: ${new Date(
                      subscription.current_period_end
                    ).toLocaleDateString(locale)}.`}
            </p>
          )}

          {!prof ? (
            <p className="text-sm text-charcoal-muted">
              {isFr
                ? 'Créez d’abord votre profil entreprise avant de souscrire.'
                : 'Create your business profile before subscribing.'}
            </p>
          ) : (
            <SubscriptionBillingActions
              hasStripeCustomer={Boolean(subscription?.stripe_customer_id)}
              hasActiveSubscription={entitlements.hasActiveSubscription}
            />
          )}

          <p className="text-xs text-charcoal-muted">
            {isFr
              ? 'Votre profil entreprise et votre portfolio ne sont jamais supprimés en cas d’expiration ou de résiliation.'
              : 'Your business profile and portfolio are never deleted if your subscription expires or is canceled.'}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
