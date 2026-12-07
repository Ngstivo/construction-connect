import { notFound } from 'next/navigation';
import { getPublicProfessionalBySlug } from '@/lib/marketplace/queries';
import { Link } from '@/lib/i18n/routing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, ShieldCheck, Globe, Phone, Briefcase, Flag } from 'lucide-react';

export default async function ProfessionalDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const isFr = locale === 'fr';
  const prof = await getPublicProfessionalBySlug(slug);

  if (!prof) {
    notFound();
  }

  const isVerified = prof.verification_status === 'approved';

  return (
    <div className="py-12">
      <div className="container-page max-w-5xl space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-6 rounded-2xl border border-border bg-white p-6 shadow-card sm:p-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {isVerified && (
                <Badge variant="success">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {isFr ? 'Entreprise vérifiée' : 'Verified Business'}
                </Badge>
              )}
              {prof.is_demo && (
                <Badge variant="warning">
                  {isFr ? 'Profil de démonstration' : 'Demonstration Profile'}
                </Badge>
              )}
              <Badge variant="outline">
                {prof.availability_status === 'available'
                  ? isFr
                    ? 'Disponible'
                    : 'Available'
                  : prof.availability_status === 'limited'
                    ? isFr
                      ? 'Disponibilité limitée'
                      : 'Limited'
                    : isFr
                      ? 'Indisponible'
                      : 'Unavailable'}
              </Badge>
            </div>

            <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">
              {prof.business_name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-charcoal-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-terracotta" />
                {prof.city} ({prof.postal_code}) · {prof.department}, {prof.region}
              </span>
              {prof.years_of_experience !== null && (
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-navy" />
                  {prof.years_of_experience} {isFr ? 'ans d’expérience' : 'years experience'}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {prof.categories.map((cat) => (
                <Badge key={cat.slug} variant="secondary">
                  {isFr ? cat.name_fr : cat.name}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:min-w-[220px]">
            <Button asChild variant="secondary" size="lg">
              <Link href="/customer/projects/new">
                {isFr ? 'Contacter / Publier un projet' : 'Contact / Post a project'}
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/contact">
                <Flag className="h-3.5 w-3.5" />
                {isFr ? 'Signaler ce profil' : 'Report profile'}
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>
                {isFr ? 'Présentation de l’entreprise' : 'About the business'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-relaxed text-charcoal">
              <p className="whitespace-pre-line">{prof.business_description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{isFr ? 'Informations légales & contact' : 'Details'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-charcoal-muted">
              <p>
                <strong className="text-navy">{isFr ? 'Statut :' : 'Type:'}</strong>{' '}
                {prof.business_type.toUpperCase()}
              </p>
              {prof.siret && (
                <p>
                  <strong className="text-navy">SIRET :</strong> {prof.siret}
                </p>
              )}
              {prof.phone && (
                <p className="flex items-center gap-1.5">
                  <Phone className="h-4 w-4 text-terracotta" />
                  <span>{prof.phone}</span>
                </p>
              )}
              {prof.website && (
                <p className="flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-terracotta" />
                  <a
                    href={prof.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-navy"
                  >
                    {prof.website}
                  </a>
                </p>
              )}
              <p className="pt-2 text-xs text-charcoal-muted">
                {isVerified
                  ? isFr
                    ? 'Documents justificatifs vérifiés par notre équipe.'
                    : 'Verification documents reviewed and approved.'
                  : isFr
                    ? 'Vérification documentaire non encore validée.'
                    : 'Verification documents not yet approved.'}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
