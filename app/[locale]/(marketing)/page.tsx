import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n/routing';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ProfessionalCard } from '@/components/marketplace/ProfessionalCard';
import { ProjectCard } from '@/components/marketplace/ProjectCard';
import {
  getTradeCategories,
  searchPublicProfessionals,
  searchPublicProjects,
} from '@/lib/marketplace/queries';
import {
  CheckCircle2,
  Search,
  ShieldCheck,
  Building2,
  ArrowRight,
  Euro,
  FileText,
  MessageSquare,
} from 'lucide-react';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations('home');
  const isFr = locale === 'fr';

  const [categories, professionalsRes, projectsRes] = await Promise.all([
    getTradeCategories(),
    searchPublicProfessionals({ pageSize: 3 }),
    searchPublicProjects({ pageSize: 3 }),
  ]);

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-border bg-white py-14 sm:py-20 lg:py-24">
        <div className="container-page grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Badge variant="secondary" className="px-3 py-1 text-xs">
              {t('heroEyebrow')}
            </Badge>

            <h1 className="font-display text-3xl font-bold leading-tight text-navy sm:text-4xl lg:text-5xl">
              {t('heroTitle')}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-charcoal-muted sm:text-lg">
              {t('heroSubtitle')}
            </p>

            {/* Direct search form */}
            <form
              action={`/${locale}/professionals`}
              method="GET"
              className="flex flex-col gap-3 rounded-xl border border-border bg-cream p-3 shadow-card sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-2 rounded-lg bg-white px-3 py-2 border border-border">
                <Search className="h-4 w-4 shrink-0 text-charcoal-muted" />
                <input
                  type="text"
                  name="q"
                  placeholder={t('searchPlaceholderTrade')}
                  className="w-full bg-transparent text-sm text-charcoal placeholder:text-charcoal-muted/70 focus:outline-none"
                />
              </div>
              <div className="flex flex-1 items-center gap-2 rounded-lg bg-white px-3 py-2 border border-border">
                <input
                  type="text"
                  name="location"
                  placeholder={t('searchPlaceholderLocation')}
                  className="w-full bg-transparent text-sm text-charcoal placeholder:text-charcoal-muted/70 focus:outline-none"
                />
              </div>
              <Button type="submit" variant="secondary" size="lg" className="shrink-0">
                {t('searchButton')}
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button asChild variant="default" size="lg">
                <Link href="/register?role=customer">{t('ctaCustomer')}</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/pricing">{t('ctaProfessional')}</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border bg-navy p-8 text-white shadow-elevated">
              <div className="mb-6 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-terracotta-100">
                  {isFr ? 'Engagements Construction Connect' : 'Marketplace Standards'}
                </span>
                <ShieldCheck className="h-5 w-5 text-terracotta" />
              </div>

              <div className="space-y-5">
                <div className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
                  <div>
                    <p className="font-semibold">
                      {isFr ? '100 % gratuit pour les clients' : '100% free for customers'}
                    </p>
                    <p className="text-sm text-navy-100">
                      {isFr
                        ? 'Publiez vos projets et comparez les devis sans frais ni commission.'
                        : 'Post unlimited projects and compare quotes with zero platform fees.'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Euro className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
                  <div>
                    <p className="font-semibold">
                      {isFr ? 'Tarif unique Pro : 35 € / mois' : 'Single Pro plan: €35 / month'}
                    </p>
                    <p className="text-sm text-navy-100">
                      {isFr
                        ? 'Un seul abonnement mensuel transparent, sans paliers cachés.'
                        : 'One transparent monthly subscription with every feature included.'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
                  <div>
                    <p className="font-semibold">
                      {isFr ? 'Couverture nationale en France' : 'All French regions covered'}
                    </p>
                    <p className="text-sm text-navy-100">
                      {isFr
                        ? 'Recherche par ville, code postal, département et région.'
                        : 'Search by city, postal code, department, and region across France.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Trade Categories */}
      <section className="py-16">
        <div className="container-page">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
                {t('popularCategoriesTitle')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-charcoal-muted">
                {t('popularCategoriesSubtitle')}
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/categories">
                {isFr ? 'Tous les corps de métier' : 'All trade categories'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {categories.slice(0, 10).map((cat) => (
              <Link
                key={cat.slug}
                href={`/professionals?trade=${cat.slug}`}
                className="group rounded-xl border border-border bg-white p-4 shadow-card transition-all hover:border-terracotta hover:shadow-elevated"
              >
                <p className="font-display text-sm font-bold text-navy group-hover:text-terracotta">
                  {isFr ? cat.name_fr : cat.name}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-charcoal-muted">
                  {isFr ? cat.description_fr : cat.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-border bg-white py-16">
        <div className="container-page">
          <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
            {t('howItWorksTitle')}
          </h2>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <Card>
              <CardContent className="pt-6 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-terracotta-50 text-terracotta">
                  <FileText className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-navy">
                  {t('step1Title')}
                </h3>
                <p className="text-sm leading-relaxed text-charcoal-muted">
                  {t('step1Desc')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy">
                  <Building2 className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-navy">
                  {t('step2Title')}
                </h3>
                <p className="text-sm leading-relaxed text-charcoal-muted">
                  {t('step2Desc')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-navy">
                  {t('step3Title')}
                </h3>
                <p className="text-sm leading-relaxed text-charcoal-muted">
                  {t('step3Desc')}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Professionals */}
      <section className="py-16">
        <div className="container-page">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
                {t('featuredProsTitle')}
              </h2>
              <p className="mt-1 text-sm text-charcoal-muted">
                {t('featuredProsSubtitle')}
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/professionals">
                {isFr ? 'Explorer l’annuaire' : 'Browse directory'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {professionalsRes.items.map((prof) => (
              <ProfessionalCard key={prof.id} professional={prof} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      {/* Recent Projects */}
      <section className="border-t border-border bg-white py-16">
        <div className="container-page">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
                {t('recentProjectsTitle')}
              </h2>
              <p className="mt-1 text-sm text-charcoal-muted">
                {t('recentProjectsSubtitle')}
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/projects">
                {isFr ? 'Voir les projets' : 'View all projects'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {projectsRes.items.map((proj) => (
              <ProjectCard key={proj.id} project={proj} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      {/* Single EUR 35 Pricing Preview */}
      <section className="bg-navy py-16 text-white">
        <div className="container-page flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <Badge variant="secondary">
              {isFr ? 'Offre unique Professionnel' : 'Single Professional Plan'}
            </Badge>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              {t('pricingPreviewTitle')}
            </h2>
            <p className="text-sm leading-relaxed text-navy-100 sm:text-base">
              {t('pricingPreviewSubtitle')}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="secondary" size="lg">
              <Link href="/pricing">{t('pricingPreviewCta')}</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/30 bg-transparent text-white hover:bg-white/10"
            >
              <Link href="/register?role=professional">
                {isFr ? 'Créer un compte Pro' : 'Register as a Pro'}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
