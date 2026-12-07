import { getTradeCategories } from '@/lib/marketplace/queries';
import { Link } from '@/lib/i18n/routing';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';

export default async function CategoriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isFr = locale === 'fr';
  const categories = await getTradeCategories();

  return (
    <div className="py-12">
      <div className="container-page space-y-8">
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold text-navy">
            {isFr ? 'Corps de métier du bâtiment' : 'Construction Trade Categories'}
          </h1>
          <p className="text-sm text-charcoal-muted">
            {isFr
              ? 'Sélectionnez une spécialité pour découvrir les professionnels ou projets associés.'
              : 'Select a specialty to browse matching professionals or published projects.'}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Card key={cat.slug} className="transition-shadow hover:shadow-elevated">
              <CardHeader>
                <CardTitle>{isFr ? cat.name_fr : cat.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-charcoal-muted">
                  {isFr ? cat.description_fr : cat.description}
                </p>
                <div className="flex flex-wrap gap-4 text-xs font-semibold">
                  <Link
                    href={`/professionals?trade=${cat.slug}`}
                    className="inline-flex items-center gap-1 text-navy hover:text-terracotta"
                  >
                    {isFr ? 'Voir les pros' : 'Browse pros'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/projects?trade=${cat.slug}`}
                    className="inline-flex items-center gap-1 text-terracotta hover:underline"
                  >
                    {isFr ? 'Voir les projets' : 'Browse projects'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
