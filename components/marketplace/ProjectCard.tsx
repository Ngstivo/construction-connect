import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from '@/lib/i18n/routing';
import { MapPin, Euro, Calendar } from 'lucide-react';
import { formatCurrencyEur } from '@/lib/utils';
import type { PublicProjectItem } from '@/lib/marketplace/queries';

export function ProjectCard({
  project,
  locale,
}: {
  project: PublicProjectItem;
  locale: string;
}) {
  const isFr = locale === 'fr';

  const urgencyMap: Record<string, { fr: string; en: string }> = {
    urgent: { fr: 'Urgent', en: 'Urgent' },
    within_1_month: { fr: 'Sous 1 mois', en: 'Within 1 month' },
    within_3_months: { fr: 'Sous 3 mois', en: 'Within 3 months' },
    flexible: { fr: 'Flexible', en: 'Flexible' },
  };

  const urgencyText = urgencyMap[project.urgency]?.[isFr ? 'fr' : 'en'] ?? project.urgency;

  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-elevated">
      <div>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {project.category && (
              <Badge variant="secondary">
                {isFr ? project.category.name_fr : project.category.name}
              </Badge>
            )}
            <Badge variant="outline">
              <Calendar className="h-3 w-3" />
              {urgencyText}
            </Badge>
            {project.is_demo && (
              <Badge variant="outline">
                {isFr ? 'Démonstration' : 'Demo'}
              </Badge>
            )}
          </div>
          <CardTitle className="mt-3 text-lg">{project.title}</CardTitle>
          <div className="flex items-center gap-1.5 text-xs text-charcoal-muted">
            <MapPin className="h-3.5 w-3.5 text-terracotta" />
            <span>
              {project.city} ({project.postal_code}) · {project.region}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <p className="line-clamp-3 text-sm leading-relaxed text-charcoal-muted">
            {project.description}
          </p>

          {(project.budget_min !== null || project.budget_max !== null) && (
            <div className="inline-flex items-center gap-1.5 rounded-md bg-cream-100 px-2.5 py-1 text-xs font-semibold text-navy">
              <Euro className="h-3.5 w-3.5 text-terracotta" />
              <span>
                {project.budget_min !== null
                  ? formatCurrencyEur(project.budget_min, locale)
                  : ''}
                {project.budget_min !== null && project.budget_max !== null
                  ? ' – '
                  : ''}
                {project.budget_max !== null
                  ? formatCurrencyEur(project.budget_max, locale)
                  : ''}
              </span>
            </div>
          )}
        </CardContent>
      </div>

      <CardFooter className="pt-2">
        <Button asChild variant="default" className="w-full">
          <Link href="/professional/projects">
            {isFr ? 'Répondre en tant que pro' : 'Respond as a professional'}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
