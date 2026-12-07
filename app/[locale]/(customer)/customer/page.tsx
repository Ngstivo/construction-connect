import { getTranslations } from 'next-intl/server';
import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Link } from '@/lib/i18n/routing';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldCheck, PlusCircle, FileText, MessageSquare, Bookmark } from 'lucide-react';

export default async function CustomerOverviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['customer', 'admin'], locale);
  const t = await getTranslations('customer');
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const [projectsRes, savedRes, convosRes] = await Promise.all([
    supabase
      .from('projects')
      .select('id, status', { count: 'exact' })
      .eq('customer_id', ctx.userId)
      .is('deleted_at', null),
    supabase
      .from('saved_professionals')
      .select('id', { count: 'exact' })
      .eq('customer_id', ctx.userId),
    supabase
      .from('conversations')
      .select('id', { count: 'exact' })
      .eq('customer_id', ctx.userId),
  ]);

  const projectCount = projectsRes.count ?? 0;
  const savedCount = savedRes.count ?? 0;
  const convoCount = convosRes.count ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">{t('welcome')}</h1>
          <p className="mt-1 text-sm text-charcoal-muted">{t('freeNotice')}</p>
        </div>
        <Button asChild variant="secondary">
          <Link href="/customer/projects/new">
            <PlusCircle className="h-4 w-4" />
            {t('navNewProject')}
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-charcoal-muted">
              {t('navProjects')}
            </CardTitle>
            <FileText className="h-4 w-4 text-terracotta" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-bold text-navy">{projectCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-charcoal-muted">
              {t('navMessages')}
            </CardTitle>
            <MessageSquare className="h-4 w-4 text-navy" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-bold text-navy">{convoCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-charcoal-muted">
              {t('navSaved')}
            </CardTitle>
            <Bookmark className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-bold text-navy">{savedCount}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-emerald-200 bg-emerald-50/50">
        <CardContent className="flex items-center gap-3 p-5 text-sm text-emerald-900">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" />
          <span>
            {isFr
              ? 'Aucun abonnement requis pour les clients : vos projets, devis et messages sont 100 % gratuits.'
              : 'No subscription required for customers: projects, quotations, and messaging are 100% free.'}
          </span>
        </CardContent>
      </Card>
    </div>
  );
}
