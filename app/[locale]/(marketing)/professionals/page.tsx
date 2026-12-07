import {
  getTradeCategories,
  searchPublicProfessionals,
} from '@/lib/marketplace/queries';
import { FRENCH_REGIONS } from '@/lib/constants/marketplace';
import { ProfessionalCard } from '@/components/marketplace/ProfessionalCard';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, Search } from 'lucide-react';
import { Link } from '@/lib/i18n/routing';

export default async function ProfessionalsDirectoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    q?: string;
    trade?: string;
    location?: string;
    region?: string;
    availability?: string;
    page?: string;
  }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const isFr = locale === 'fr';
  const page = Math.max(1, Number(sp.page) || 1);

  const [categories, result] = await Promise.all([
    getTradeCategories(),
    searchPublicProfessionals({
      q: sp.q,
      trade: sp.trade,
      location: sp.location,
      region: sp.region,
      availability: sp.availability,
      page,
      pageSize: 12,
    }),
  ]);

  return (
    <div className="py-12">
      <div className="container-page space-y-8">
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold text-navy">
            {isFr
              ? 'Annuaire des professionnels du BTP'
              : 'Construction Professionals Directory'}
          </h1>
          <p className="text-sm text-charcoal-muted">
            {isFr
              ? 'Recherchez par corps de métier, ville, code postal, département ou région en France.'
              : 'Search by trade category, city, postal code, department, or region across France.'}
          </p>
        </div>

        {/* Filters Form */}
        <form
          method="GET"
          className="grid gap-3 rounded-xl border border-border bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            name="q"
            defaultValue={sp.q ?? ''}
            placeholder={isFr ? 'Nom d’entreprise ou mot-clé' : 'Business name or keyword'}
            className="h-10 rounded-lg border border-input px-3 text-sm"
          />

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
            name="region"
            defaultValue={sp.region ?? ''}
            className="h-10 rounded-lg border border-input bg-white px-3 text-sm"
          >
            <option value="">{isFr ? 'Toutes les régions' : 'All regions'}</option>
            {FRENCH_REGIONS.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <Button type="submit" variant="secondary" className="flex-1">
              <Search className="h-4 w-4" />
              {isFr ? 'Rechercher' : 'Search'}
            </Button>
            <Button asChild variant="outline">
              <Link href="/professionals">{isFr ? 'Effacer' : 'Reset'}</Link>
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
                ? 'Profils de démonstration affichés en attendant des inscriptions réelles dans la base.'
                : 'Showing clearly labeled demonstration profiles until real businesses register.'}
            </span>
          </div>
        )}

        {result.items.length === 0 ? (
          <EmptyState
            icon={Building2}
            title={isFr ? 'Aucun professionnel trouvé' : 'No professionals found'}
            description={
              isFr
                ? 'Essayez d’élargir votre zone géographique ou de réinitialiser les filtres.'
                : 'Try broadening your location filters or resetting the search.'
            }
            actionLabel={isFr ? 'Réinitialiser la recherche' : 'Reset search'}
            actionHref={`/${locale}/professionals`}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((prof) => (
              <ProfessionalCard key={prof.id} professional={prof} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
