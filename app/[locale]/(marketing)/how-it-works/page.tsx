import { Link } from '@/lib/i18n/routing';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, FileText, Users, Building2 } from 'lucide-react';

export default async function HowItWorksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isFr = locale === 'fr';

  return (
    <div className="py-14">
      <div className="container-page max-w-5xl space-y-12">
        <div className="space-y-3 text-center">
          <h1 className="font-display text-3xl font-bold text-navy sm:text-4xl">
            {isFr ? 'Comment fonctionne Construction Connect ?' : 'How Construction Connect Works'}
          </h1>
          <p className="mx-auto max-w-2xl text-sm text-charcoal-muted sm:text-base">
            {isFr
              ? 'Une place de marché BTP conçue pour connecter simplement les porteurs de projets et les professionnels du bâtiment en France.'
              : 'A two-sided construction marketplace connecting project owners and tradespeople across France.'}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6 space-y-3">
              <Users className="h-6 w-6 text-terracotta" />
              <h2 className="font-display text-lg font-bold text-navy">
                {isFr ? '1. Client → Professionnel' : '1. Customer to Professional'}
              </h2>
              <p className="text-sm text-charcoal-muted">
                {isFr
                  ? 'Consultez l’annuaire gratuitement, filtrez par corps de métier et localisation en France, puis contactez les entreprises qui vous conviennent.'
                  : 'Search the directory for free, filter by trade and French location, and contact suitable businesses.'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-3">
              <FileText className="h-6 w-6 text-navy" />
              <h2 className="font-display text-lg font-bold text-navy">
                {isFr ? '2. Projet → Professionnel' : '2. Project to Professional'}
              </h2>
              <p className="text-sm text-charcoal-muted">
                {isFr
                  ? 'Publiez votre cahier des charges gratuitement. Les professionnels abonnés de votre zone géographique vous transmettent leurs devis.'
                  : 'Publish your project for free. Active subscribed professionals in your trade and area submit responses and quotes.'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-3">
              <Building2 className="h-6 w-6 text-emerald-700" />
              <h2 className="font-display text-lg font-bold text-navy">
                {isFr ? '3. Professionnel → Client' : '3. Professional to Customer'}
              </h2>
              <p className="text-sm text-charcoal-muted">
                {isFr
                  ? 'Créez votre fiche complète, publiez vos services et votre portfolio pour 35 €/mois sans aucune commission sur vos chantiers.'
                  : 'Maintain your business profile, service listings, and portfolio for EUR 35/month with zero project commissions.'}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="rounded-2xl border border-border bg-white p-8 shadow-card flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <h3 className="font-display text-xl font-bold text-navy">
              {isFr ? 'Prêt à démarrer ?' : 'Ready to get started?'}
            </h3>
            <p className="flex items-center gap-2 text-sm text-charcoal-muted">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {isFr
                ? 'Inscription gratuite pour les clients · 35 €/mois pour les professionnels'
                : 'Free for customers · EUR 35/month for professionals'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="default">
              <Link href="/register?role=customer">
                {isFr ? 'Publier un projet' : 'Post a project'}
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/register?role=professional">
                {isFr ? 'Devenir pro partenaire' : 'Join as a pro'}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
