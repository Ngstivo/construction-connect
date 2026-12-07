import { Badge } from '@/components/ui/badge';

export default async function CookiesPage({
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
          {isFr ? 'Politique relative aux Cookies' : 'Cookie Policy'}
        </h1>
        <p className="text-sm leading-relaxed text-charcoal-muted">
          {isFr
            ? 'Construction Connect utilise des cookies strictement nécessaires à l’authentification sécurisée (Supabase Auth) et à la mémorisation de votre préférence de langue (français/anglais).'
            : 'Construction Connect uses strictly necessary cookies for secure authentication (Supabase Auth) and remembering your language preference (French/English).'}
        </p>
      </div>
    </div>
  );
}
