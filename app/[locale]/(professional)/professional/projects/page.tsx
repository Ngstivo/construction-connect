import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { getProfessionalEntitlements } from '@/lib/permissions/entitlements';
import { Link } from '@/lib/i18n/routing';
import { ProjectResponseForm } from '@/components/forms/ProjectResponseForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { formatCurrencyEur } from '@/lib/utils';
import { MapPin, Euro, Lock, FileText } from 'lucide-react';

export default async function ProfessionalBrowseProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ location?: string; matchMyTrades?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const ctx = await requireRole(['professional', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();
  const prof = ctx.professionalProfile;

  const [{ data: subscription }, { data: profCats }] = prof
    ? await Promise.all([
        supabase
          .from('subscriptions')
          .select('*')
          .eq('professional_id', prof.id)
          .maybeSingle(),
        supabase
          .from('professional_categories')
          .select('category_id')
          .eq('professional_id', prof.id),
      ])
    : [{ data: null }, { data: [] }];

  const entitlements = getProfessionalEntitlements(subscription ?? null);
  const myCategoryIds = (profCats ?? []).map((c) => c.category_id);

  let query = supabase
    .from('projects')
    .select('*, trade_categories(slug, name, name_fr)')
    .eq('status', 'published')
    .is('deleted_at', null)
    .order('published_at', { ascending: false })
    .limit(30);

  if (sp.matchMyTrades === '1' && myCategoryIds.length > 0) {
    query = query.in('category_id', myCategoryIds);
  }
  if (sp.location) {
    const loc = sp.location.trim();
    query = query.or(
      `city.ilike.%${loc}%,postal_code.ilike.%${loc}%,department.ilike.%${loc}%`
    );
  }

  const { data: projects } = await query;

  const { data: myResponses } = prof
    ? await supabase
        .from('project_responses')
        .select('project_id')
        .eq('professional_id', prof.id)
    : { data: [] };

  const respondedIds = new Set((myResponses ?? []).map((r) => r.project_id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">
            {isFr ? 'Opportunités de chantiers' : 'Customer Project Opportunities'}
          </h1>
          <p className="mt-1 text-sm text-charcoal-muted">
            {isFr
              ? 'Découvrez les projets publiés correspondant à vos corps de métier et zones d’intervention.'
              : 'Discover published projects matching your trade categories and service areas.'}
          </p>
        </div>
      </div>

      {!entitlements.hasActiveSubscription && (
        <Card className="border-terracotta/50 bg-terracotta-50/70">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 text-sm">
            <div className="flex items-center gap-2.5 text-navy">
              <Lock className="h-4 w-4 text-terracotta" />
              <span>
                {isFr
                  ? 'Abonnement Professionnel (35 €/mois) requis pour soumettre des devis aux clients.'
                  : 'Professional subscription (€35/month) required to submit proposals to customers.'}
              </span>
            </div>
            <Button asChild variant="secondary" size="sm">
              <Link href="/professional/subscription">
                {isFr ? 'Activer (35 €/mois)' : 'Activate (€35/mo)'}
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <form method="GET" className="flex flex-wrap gap-3 rounded-xl border border-border bg-white p-4">
        <input
          type="text"
          name="location"
          defaultValue={sp.location ?? ''}
          placeholder={isFr ? 'Ville, code postal ou dép.' : 'City, postal code, dept.'}
          className="h-10 flex-1 min-w-[200px] rounded-lg border border-input px-3 text-sm"
        />
        <label className="flex items-center gap-2 text-sm text-charcoal">
          <input
            type="checkbox"
            name="matchMyTrades"
            value="1"
            defaultChecked={sp.matchMyTrades === '1'}
          />
          {isFr ? 'Mes corps de métier uniquement' : 'My trades only'}
        </label>
        <Button type="submit" variant="default" size="sm">
          {isFr ? 'Filtrer' : 'Filter'}
        </Button>
      </form>

      {!projects || projects.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={isFr ? 'Aucun projet disponible' : 'No matching projects'}
          description={
            isFr
              ? 'Essayez d’élargir vos filtres géographiques ou de métiers.'
              : 'Try broadening your location or trade filters.'
          }
        />
      ) : (
        <div className="grid gap-4">
          {projects.map((proj) => {
            const alreadyResponded = respondedIds.has(proj.id);
            return (
              <Card key={proj.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    {proj.trade_categories && (
                      <Badge variant="secondary">
                        {isFr
                          ? proj.trade_categories.name_fr
                          : proj.trade_categories.name}
                      </Badge>
                    )}
                    <Badge variant="outline">{proj.urgency}</Badge>
                    {alreadyResponded && (
                      <Badge variant="success">
                        {isFr ? 'Proposition envoyée' : 'Responded'}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="pt-1">{proj.title}</CardTitle>
                  <div className="flex flex-wrap gap-4 text-xs text-charcoal-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-terracotta" />
                      {proj.city} ({proj.postal_code}) · {proj.region}
                    </span>
                    {(proj.budget_min !== null || proj.budget_max !== null) && (
                      <span className="inline-flex items-center gap-1 font-semibold text-navy">
                        <Euro className="h-3.5 w-3.5 text-terracotta" />
                        {proj.budget_min !== null
                          ? formatCurrencyEur(proj.budget_min, locale)
                          : ''}{' '}
                        –{' '}
                        {proj.budget_max !== null
                          ? formatCurrencyEur(proj.budget_max, locale)
                          : ''}
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-charcoal">{proj.description}</p>

                  {prof && entitlements.canRespondToProjects && !alreadyResponded && (
                    <div className="mt-4">
                      <ProjectResponseForm
                        projectId={proj.id}
                        professionalId={prof.id}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
