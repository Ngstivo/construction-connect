import { Badge } from '@/components/ui/badge';

export default async function TermsPage({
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
            ? 'Modèle éditable — validation juridique FR/UE requise avant mise en ligne'
            : 'Editable template — requires qualified French/EU legal review before launch'}
        </Badge>
        <h1 className="font-display text-3xl font-bold text-navy">
          {isFr ? 'Conditions Générales d’Utilisation' : 'Terms and Conditions'}
        </h1>
        <div className="space-y-4 text-sm leading-relaxed text-charcoal-muted">
          <p>
            {isFr
              ? 'Construction Connect est une plateforme de mise en relation entre clients et professionnels du bâtiment en France. La plateforme n’intervient pas en qualité de maître d’œuvre ni de prestataire de travaux et ne traite pas les paiements de chantier entre clients et professionnels.'
              : 'Construction Connect is a marketplace connecting customers and construction professionals in France. The platform does not act as a contractor and does not process construction payments between customers and professionals.'}
          </p>
          <p>
            {isFr
              ? 'Les professionnels sont seuls responsables de leurs obligations légales, immatriculations (SIREN/SIRET) et assurances obligatoires, notamment l’assurance responsabilité civile décennale lorsque applicable.'
              : 'Professionals are solely responsible for their legal obligations, business registrations (SIREN/SIRET), and mandatory insurance, including French assurance décennale where applicable.'}
          </p>
        </div>
      </div>
    </div>
  );
}
