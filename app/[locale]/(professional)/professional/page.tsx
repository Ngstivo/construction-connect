import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { getProfessionalEntitlements } from '@/lib/permissions/entitlements';
import { Link } from '@/lib/i18n/routing';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertCircle,
  CheckCircle2,
  Briefcase,
  MessageSquare,
  FileText,
  CreditCard,
} from 'lucide-react';

export default async function ProfessionalOverviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['professional', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const prof = ctx.professionalProfile;

  const [subRes, respRes, convoRes, listingsRes] = prof
    ? await Promise.all([
        supabase
          .from('subscriptions')
          .select('*')
          .eq('professional_id', prof.id)
          .maybeSingle(),
        supabase
          .from('project_responses')
          .select('id', { count: 'exact' })
          .eq('professional_id', prof.id),
        supabase
          .from('conversations')
          .select('id', { count: 'exact' })
          .eq('professional_id', prof.id),
        supabase
          .from('service_listings')
          .select('id', { count: 'exact' })
          .eq('professional_id', prof.id),
      ])
    : [{ data: null }, { count: 0 }, { count: 0 }, { count: 0 }];

  const entitlements = getProfessionalEntitlements(subRes.data ?? null);

  // Profile completion indicator
  const completionChecks = [
    Boolean(prof?.business_name),
    Boolean(prof?.business_description && prof.business_description.length >= 20),
    Boolean(prof?.city && prof?.postal_code),
    Boolean(prof?.siret || prof?.siren),
    Boolean(entitlements.hasActiveSubscription),
  ];
  const completionPct = Math.round(
    (completionChecks.filter(Boolean).length / completionChecks.length) * 100
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">
            {isFr ? 'Tableau de bord professionnel' : 'Professional Dashboard'}
          </h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            {prof
              ? prof.business_name
              : isFr
                ? 'Complétez votre profil d’entreprise pour devenir visible.'
                : 'Complete your business profile to become discoverable.'}
          </p>
        </div>
        {!prof && (
          <Button asChild variant="secondary">
            <Link href="/professional/profile">
              {isFr ? 'Créer mon profil entreprise' : 'Create business profile'}
            </Link>
          </Button>
        )}
      </div>

      {/* Subscription status alert */}
      {!entitlements.hasActiveSubscription ? (
        <Card className="border-terracotta/50 bg-terracotta-50/60">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
              <div>
                <p className="font-semibold text-navy">
                  {isFr
                    ? 'Activez votre abonnement Professionnel (35 € / mois)'
                    : 'Activate your Professional subscription (€35 / month)'}
                </p>
                <p className="text-sm text-charcoal-muted">
                  {isFr
                    ? 'Débloquez la réponse aux projets clients et la visibilité complète dans l’annuaire.'
                    : 'Unlock responding to customer projects and enhanced directory visibility.'}
                </p>
              </div>
            </div>
            <Button asChild variant="secondary">
              <Link href="/professional/subscription">
                <CreditCard className="h-4 w-4" />
                {isFr ? 'S’abonner (35 €/mois)' : 'Subscribe (€35/mo)'}
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-2.5 text-sm text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              <span>
                {isFr
                  ? 'Abonnement Professionnel actif (35 €/mois) — Accès complet activé.'
                  : 'Professional subscription active (€35/month) — Full access enabled.'}
              </span>
            </div>
            <Badge variant="success">{entitlements.status}</Badge>
          </CardContent>
        </Card>
      )}

      {/* Profile completion + stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-charcoal-muted">
              {isFr ? 'Complétion du profil' : 'Profile completion'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="font-display text-3xl font-bold text-navy">
              {completionPct}%
            </p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-cream-200">
              <div
                className="h-full bg-terracotta transition-all"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-charcoal-muted">
              {isFr ? 'Mes services' : 'Service listings'}
            </CardTitle>
            <Briefcase className="h-4 w-4 text-terracotta" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-bold text-navy">
              {listingsRes.count ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-charcoal-muted">
              {isFr ? 'Réponses envoyées' : 'Responses sent'}
            </CardTitle>
            <FileText className="h-4 w-4 text-navy" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-bold text-navy">
              {respRes.count ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-charcoal-muted">
              {isFr ? 'Conversations' : 'Conversations'}
            </CardTitle>
            <MessageSquare className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-bold text-navy">
              {convoRes.count ?? 0}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
