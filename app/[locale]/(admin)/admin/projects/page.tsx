import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { revalidatePath } from 'next/cache';

export default async function AdminProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireRole(['admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const { data: projects } = await supabase
    .from('projects')
    .select('id, title, city, postal_code, status, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  async function removeProject(formData: FormData) {
    'use server';
    const projectId = String(formData.get('projectId'));
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;

    await sb
      .from('projects')
      .update({ status: 'removed', deleted_at: new Date().toISOString() })
      .eq('id', projectId);

    await sb.from('admin_audit_logs').insert({
      admin_id: user.id,
      action: 'remove_project',
      entity_type: 'project',
      entity_id: projectId,
      details: {},
    });

    revalidatePath(`/${locale}/admin/projects`);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Modération des projets' : 'Project Moderation'}
      </h1>
      <div className="space-y-3">
        {(projects ?? []).map((p) => (
          <Card key={p.id}>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">{p.title}</CardTitle>
                <p className="text-xs text-charcoal-muted">
                  {p.city} ({p.postal_code})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{p.status}</Badge>
                {p.status !== 'removed' && (
                  <form action={removeProject}>
                    <input type="hidden" name="projectId" value={p.id} />
                    <Button type="submit" variant="destructive" size="sm">
                      {isFr ? 'Retirer' : 'Remove'}
                    </Button>
                  </form>
                )}
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
