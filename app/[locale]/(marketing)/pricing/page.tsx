import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n/routing';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations('pricing');
  const isFr = locale === 'fr';
  const features = t.raw('features') as string[];

  return (
    <div className="py-14 sm:py-20">
      <div className="container-page max-w-5xl space-y-12">
        <div className="text-center space-y-4">
          <Badge variant="secondary">
            {isFr ? 'Transparence tarifaire' : 'Transparent Pricing'}
          </Badge>
          <h1 className="font-display text-3xl font-bold text-navy sm:text-4xl">
            {t('title')}
          </h1>
          <p className="mx-auto max-w-2xl text-base text-charcoal-muted">
            {t('subtitle')}
          </p>
        </div>

        {/* Customer Free Banner */}
        <Card className="border-emerald-200 bg-emerald-50/60">
          <CardContent className="flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                <ShieldCheck className="h-4 w-4" />
                <span>{isFr ? '100 % Gratuit pour les clients' : '100% Free for Customers'}</span>
              </div>
              <h2 className="font-display text-xl font-bold text-navy">
                {t('customerBannerTitle')}
              </h2>
              <p className="max-w-2xl text-sm text-charcoal-muted">
                {t('customerBannerDesc')}
              </p>
            </div>
            <Button asChild variant="default" className="shrink-0">
              <Link href="/register?role=customer">{t('customerBannerCta')}</Link>
            </Button>
          </CardContent>
        </Card>

        {/* Single Professional Plan (EUR 35/month ONLY) */}
        <Card className="mx-auto max-w-2xl border-2 border-navy shadow-elevated">
          <CardHeader className="border-b border-border bg-navy text-white rounded-t-lg p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <Badge variant="secondary" className="mb-3">
                  {isFr ? 'Formule unique tout compris' : 'All-Inclusive Single Plan'}
                </Badge>
                <CardTitle className="text-2xl text-white">{t('planName')}</CardTitle>
              </div>
              <div className="text-left sm:text-right">
                <span className="font-display text-4xl font-bold text-white">
                  {t('planPrice')}
                </span>
                <p className="text-xs text-navy-100">{t('planInterval')}</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-navy-100">{t('planDesc')}</p>
          </CardHeader>

          <CardContent className="space-y-6 p-8">
            <ul className="grid gap-3 sm:grid-cols-2">
              {features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm text-charcoal">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-lg border border-border bg-cream p-4 text-xs leading-relaxed text-charcoal-muted">
              {t('billingNote')}
            </div>

            <Button asChild variant="secondary" size="lg" className="w-full">
              <Link href="/register?role=professional">{t('planCta')}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
