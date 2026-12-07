import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Link } from '@/lib/i18n/routing';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { FileText, PlusCircle, MapPin } from 'lucide-react';
import { revalidatePath } from 'next/cache';

export default async function CustomerProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['customer', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const { data: projects } = await supabase
    .from('projects')
    .select('*, trade_categories(name, name_fr)')
    .eq('customer_id', ctx.userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  async function closeProject(formData: FormData) {
    'use server';
    const projectId = formData.get('projectId') as string;
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;
    await sb
      .from('projects')
      .update({ status: 'closed' })
      .eq('id', projectId)
      .eq('customer_id', user.id);
    revalidatePath(`/${locale}/customer/projects`);
  }

  async function softDeleteProject(formData: FormData) {
    'use server';
    const projectId = formData.get('projectId') as string;
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;
    await sb
      .from('projects')
      .update({ deleted_at: new Date().toISOString(), status: 'closed' })
      .eq('id', projectId)
      .eq('customer_id', user.id);
    revalidatePath(`/${locale}/customer/projects`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-navy">
          {isFr ? 'Mes projets' : 'My Projects'}
        </h1>
        <Button asChild variant="secondary">
          <Link href="/customer/projects/new">
            <PlusCircle className="h-4 w-4" />
            {isFr ? 'Nouveau projet' : 'New project'}
          </Link>
        </Button>
      </div>

      {!projects || projects.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={isFr ? 'Aucun projet créé' : 'No projects yet'}
          description={
            isFr
              ? 'Publiez votre premier projet gratuitement pour recevoir des devis de professionnels.'
              : 'Post your first project for free to receive quotations from professionals.'
          }
          actionLabel={isFr ? 'Publier un projet' : 'Post a project'}
          actionHref={`/${locale}/customer/projects/new`}
        />
      ) : (
        <div className="grid gap-4">
          {projects.map((proj) => (
            <Card key={proj.id}>
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        proj.status === 'published'
                          ? 'success'
                          : proj.status === 'draft'
                            ? 'warning'
                            : 'outline'
                      }
                    >
                      {proj.status}
                    </Badge>
                    {proj.trade_categories && (
                      <Badge variant="secondary">
                        {isFr
                          ? proj.trade_categories.name_fr
                          : proj.trade_categories.name}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="pt-1">{proj.title}</CardTitle>
                  <p className="flex items-center gap-1 text-xs text-charcoal-muted">
                    <MapPin className="h-3.5 w-3.5 text-terracotta" />
                    {proj.city} ({proj.postal_code})
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/customer/projects/${proj.id}/edit`}>
                      {isFr ? 'Modifier' : 'Edit'}
                    </Link>
                  </Button>
                  {proj.status === 'published' && (
                    <form action={closeProject}>
                      <input type="hidden" name="projectId" value={proj.id} />
                      <Button type="submit" variant="outline" size="sm">
                        {isFr ? 'Clôturer' : 'Close'}
                      </Button>
                    </form>
                  )}
                  <form action={softDeleteProject}>
                    <input type="hidden" name="projectId" value={proj.id} />
                    <Button type="submit" variant="ghost" size="sm">
                      {isFr ? 'Supprimer' : 'Delete'}
                    </Button>
                  </form>
                </div>
              </CardHeader>
              <CardContent>
                <p className="line-clamp-2 text-sm text-charcoal-muted">
                  {proj.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
