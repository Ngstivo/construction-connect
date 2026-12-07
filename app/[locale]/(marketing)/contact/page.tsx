import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, MapPin } from 'lucide-react';

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isFr = locale === 'fr';

  return (
    <div className="py-12">
      <div className="container-page max-w-3xl space-y-6">
        <h1 className="font-display text-3xl font-bold text-navy">
          {isFr ? 'Contact & Support' : 'Contact & Support'}
        </h1>
        <Card>
          <CardHeader>
            <CardTitle>
              {isFr ? 'Contacter l’équipe Construction Connect' : 'Reach our team'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-charcoal-muted">
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-terracotta" />
              <span>support@construction-connect.fr</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-terracotta" />
              <span>France — {isFr ? 'Support du lundi au vendredi' : 'Support Monday to Friday'}</span>
            </p>
            <p>
              {isFr
                ? 'Pour signaler un contenu ou un profil abusif, utilisez le bouton « Signaler » disponible depuis votre espace connecté.'
                : 'To report abusive content or a profile, use the report feature from your signed-in dashboard.'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
