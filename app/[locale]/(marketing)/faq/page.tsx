import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isFr = locale === 'fr';

  const faqs = isFr
    ? [
        {
          q: 'L’utilisation est-elle vraiment gratuite pour les clients ?',
          a: 'Oui. Les particuliers et donneurs d’ordre peuvent s’inscrire, publier des projets, parcourir l’annuaire et échanger avec les professionnels sans aucun frais ni commission.',
        },
        {
          q: 'Combien coûte l’abonnement professionnel ?',
          a: 'Il existe une seule formule unique à 35 € par mois, incluant l’ensemble des fonctionnalités de la plateforme (profil, plusieurs catégories, zones d’intervention, portfolio, accès aux projets, devis et messagerie).',
        },
        {
          q: 'Que se passe-t-il si un professionnel résilie son abonnement ?',
          a: 'L’accès reste actif jusqu’à la fin de la période mensuelle payée. À expiration, les avantages liés à l’abonnement sont restreints, mais le profil et l’historique ne sont jamais supprimés.',
        },
        {
          q: 'Construction Connect garantit-il un nombre de chantiers ?',
          a: 'Non. Construction Connect met en relation clients et professionnels sans garantir de volume de prospects, de classement ou de chiffre d’affaires.',
        },
      ]
    : [
        {
          q: 'Is Construction Connect really free for customers?',
          a: 'Yes. Customers can register, publish projects, search professionals, and exchange messages completely free with zero platform fees or commissions.',
        },
        {
          q: 'How much does the Professional subscription cost?',
          a: 'There is a single all-inclusive Professional subscription at EUR 35 per month. There are no Basic, Pro, or Enterprise tiers.',
        },
        {
          q: 'What happens if a professional cancels their subscription?',
          a: 'Paid access continues until the end of the current billing period. Upon expiration, subscription-dependent features are restricted, while your business profile and account history remain preserved.',
        },
        {
          q: 'Does Construction Connect guarantee leads or jobs?',
          a: 'No. We provide marketplace tools and visibility without guaranteeing leads, rankings, or revenue.',
        },
      ];

  return (
    <div className="py-12">
      <div className="container-page max-w-3xl space-y-6">
        <h1 className="font-display text-3xl font-bold text-navy">
          {isFr ? 'Questions fréquentes (FAQ)' : 'Frequently Asked Questions'}
        </h1>
        <div className="space-y-4">
          {faqs.map((item) => (
            <Card key={item.q}>
              <CardHeader>
                <CardTitle className="text-base">{item.q}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-charcoal-muted">{item.a}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
