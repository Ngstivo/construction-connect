import { Link } from '@/lib/i18n/routing';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, ShieldCheck, Clock, ArrowRight } from 'lucide-react';
import type { PublicProfessionalItem } from '@/lib/marketplace/queries';

export function ProfessionalCard({
  professional,
  locale,
}: {
  professional: PublicProfessionalItem;
  locale: string;
}) {
  const isFr = locale === 'fr';
  const isVerified = professional.verification_status === 'approved';

  const availabilityLabel =
    professional.availability_status === 'available'
      ? isFr
        ? 'Disponible'
        : 'Available'
      : professional.availability_status === 'limited'
        ? isFr
          ? 'Disponibilité limitée'
          : 'Limited availability'
        : isFr
          ? 'Indisponible'
          : 'Unavailable';

  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-elevated">
      <div>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge
              variant={
                professional.availability_status === 'available'
                  ? 'success'
                  : professional.availability_status === 'limited'
                    ? 'warning'
                    : 'outline'
              }
            >
              <Clock className="h-3 w-3" />
              {availabilityLabel}
            </Badge>

            {isVerified && (
              <Badge variant="default">
                <ShieldCheck className="h-3 w-3 text-emerald-500" />
                {isFr ? 'Vérifié' : 'Verified'}
              </Badge>
            )}

            {professional.is_demo && (
              <Badge variant="outline">
                {isFr ? 'Démonstration' : 'Demonstration'}
              </Badge>
            )}
          </div>

          <CardTitle className="mt-3 text-lg">{professional.business_name}</CardTitle>
          <div className="flex items-center gap-1.5 text-xs text-charcoal-muted">
            <MapPin className="h-3.5 w-3.5 text-terracotta" />
            <span>
              {professional.city} ({professional.postal_code}) · {professional.region}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <p className="line-clamp-3 text-sm leading-relaxed text-charcoal-muted">
            {professional.business_description}
          </p>

          <div className="flex flex-wrap gap-1.5">
            {professional.categories.slice(0, 3).map((cat) => (
              <Badge key={cat.slug} variant="secondary">
                {isFr ? cat.name_fr : cat.name}
              </Badge>
            ))}
          </div>
        </CardContent>
      </div>

      <CardFooter className="pt-2">
        <Button asChild variant="outline" className="w-full">
          <Link href={`/professionals/${professional.slug}`}>
            <span>{isFr ? 'Voir le profil' : 'View profile'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
