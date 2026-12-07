import { getTradeCategories, searchPublicProjects } from '@/lib/marketplace/queries';
import { ProjectCard } from '@/components/marketplace/ProjectCard';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Search, Lock } from 'lucide-react';
import { Link } from '@/lib/i18n/routing';

export default async function PublicProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    trade?: string;
    location?: string;
    urgency?: string;
    page?: string;
  }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const isFr = locale === 'fr';
  const page = Math.max(1, Number(sp.page) || 1);

  const [categories, result] = await Promise.all([
    getTradeCategories(),
    searchPublicProjects({
      trade: sp.trade,
      location: sp.location,
      urgency: sp.urgency,
      page,
      pageSize: 12,
    }),
  ]);

  return (
    <div className="py-12">
      <div className="container-page space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-bold text-navy">
              {isFr ? 'Projets de travaux publiés' : 'Published Construction Projects'}
            </h1>
            <p className="flex items-center gap-1.5 text-sm text-charcoal-muted">
              <Lock className="h-4 w-4 text-terracotta" />
              {isFr
                ? 'Les adresses exactes et coordonnées des clients restent strictement privées.'
                : 'Exact customer addresses and private contact details are never exposed publicly.'}
            </p>
          </div>
          <Button asChild variant="secondary">
            <Link href="/customer/projects/new">
              {isFr ? 'Publier un projet (Gratuit)' : 'Post a project (Free)'}
            </Link>
          </Button>
        </div>

        <form
          method="GET"
          className="grid gap-3 rounded-xl border border-border bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-4"
        >
          <select
            name="trade"
            defaultValue={sp.trade ?? ''}
            className="h-10 rounded-lg border border-input bg-white px-3 text-sm"
          >
            <option value="">
              {isFr ? 'Tous les corps de métier' : 'All trade categories'}
            </option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {isFr ? c.name_fr : c.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            name="location"
            defaultValue={sp.location ?? ''}
            placeholder={isFr ? 'Ville, code postal ou dép.' : 'City, postal code, dept.'}
            className="h-10 rounded-lg border border-input px-3 text-sm"
          />

          <select
            name="urgency"
            defaultValue={sp.urgency ?? ''}
            className="h-10 rounded-lg border border-input bg-white px-3 text-sm"
          >
            <option value="">{isFr ? 'Toutes échéances' : 'Any timing'}</option>
            <option value="urgent">{isFr ? 'Urgent' : 'Urgent'}</option>
            <option value="within_1_month">{isFr ? 'Sous 1 mois' : 'Within 1 month'}</option>
            <option value="within_3_months">{isFr ? 'Sous 3 mois' : 'Within 3 months'}</option>
            <option value="flexible">{isFr ? 'Flexible' : 'Flexible'}</option>
          </select>

          <div className="flex gap-2">
            <Button type="submit" variant="secondary" className="flex-1">
              <Search className="h-4 w-4" />
              {isFr ? 'Filtrer' : 'Filter'}
            </Button>
            <Button asChild variant="outline">
              <Link href="/projects">{isFr ? 'Effacer' : 'Reset'}</Link>
            </Button>
          </div>
        </form>

        {result.isDemoFallback && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            <Badge variant="warning">
              {isFr ? 'Mode démonstration' : 'Demonstration Data'}
            </Badge>
            <span>
              {isFr
                ? 'Projets de démonstration affichés en attendant de vraies publications clients.'
                : 'Showing clearly labeled demonstration projects until real customer projects are published.'}
            </span>
          </div>
        )}

        {result.items.length === 0 ? (
          <EmptyState
            icon={FileText}
            title={isFr ? 'Aucun projet trouvé' : 'No projects found'}
            description={
              isFr
                ? 'Aucun projet ne correspond à ces critères pour le moment.'
                : 'No published projects match these filters yet.'
            }
            actionLabel={isFr ? 'Réinitialiser' : 'Reset filters'}
            actionHref={`/${locale}/projects`}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((proj) => (
              <ProjectCard key={proj.id} project={proj} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
