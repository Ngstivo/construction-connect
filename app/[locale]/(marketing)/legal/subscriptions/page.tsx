import { Badge } from '@/components/ui/badge';

export default async function SubscriptionTermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isFr = locale === 'fr';

  return (
    <div className="py-12">
      <div className="container-page max-w-3xl space-y-6">
        <Badge variant="warning">
          {isFr
            ? 'Modèle éditable — validation juridique requise avant mise en ligne'
            : 'Editable template — requires legal review before launch'}
        </Badge>
        <h1 className="font-display text-3xl font-bold text-navy">
          {isFr ? 'Conditions d’Abonnement Professionnel' : 'Subscription Terms'}
        </h1>
        <div className="space-y-4 text-sm leading-relaxed text-charcoal-muted">
          <p>
            {isFr
              ? 'L’abonnement Professionnel est proposé au tarif unique de 35 € par mois, à renouvellement mensuel automatique via Stripe. Les clients particuliers et donneurs d’ordre ne sont jamais facturés.'
              : 'The Professional subscription is offered at a single price of EUR 35 per month with automatic monthly renewal via Stripe. Customers are never charged.'}
          </p>
          <p>
            {isFr
              ? 'Vous pouvez annuler le renouvellement à tout moment depuis le portail de facturation Stripe. L’accès reste actif jusqu’au terme de la période en cours et vos données de profil sont conservées.'
              : 'You may cancel renewal anytime via the Stripe billing portal. Access continues until the end of your paid billing period and your profile data is preserved.'}
          </p>
        </div>
      </div>
    </div>
  );
}
