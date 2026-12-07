import { Badge } from '@/components/ui/badge';

export default async function PrivacyPage({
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
            ? 'Modèle éditable — validation RGPD / CNIL requise avant mise en ligne'
            : 'Editable template — requires qualified French/EU GDPR legal review before launch'}
        </Badge>
        <h1 className="font-display text-3xl font-bold text-navy">
          {isFr ? 'Politique de Confidentialité (RGPD)' : 'Privacy Policy (GDPR)'}
        </h1>
        <div className="space-y-4 text-sm leading-relaxed text-charcoal-muted">
          <p>
            {isFr
              ? 'Les données personnelles collectées sont strictement nécessaires à la création de votre compte, la gestion des projets, la messagerie et la facturation des abonnements professionnels.'
              : 'Personal data collected is strictly limited to account management, project publication, messaging, and professional subscription billing.'}
          </p>
          <p>
            {isFr
              ? 'Conformément au RGPD, vous disposez d’un droit d’accès, de rectification, de portabilité et de suppression de vos données personnelles depuis vos paramètres de compte ou en contactant support@construction-connect.fr.'
              : 'Under the GDPR, you have the right to access, rectify, export, and delete your personal data from your account settings or by contacting support@construction-connect.fr.'}
          </p>
        </div>
      </div>
    </div>
  );
}
