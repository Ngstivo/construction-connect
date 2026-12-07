import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { revalidatePath } from 'next/cache';

export default async function AdminReportsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireRole(['admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const { data: reports } = await supabase
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  async function resolveReport(formData: FormData) {
    'use server';
    const reportId = String(formData.get('reportId'));
    const status = String(formData.get('status')) as 'resolved' | 'dismissed';
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;

    await sb
      .from('reports')
      .update({
        status,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', reportId);

    await sb.from('admin_audit_logs').insert({
      admin_id: user.id,
      action: `report_${status}`,
      entity_type: 'report',
      entity_id: reportId,
      details: { status },
    });

    revalidatePath(`/${locale}/admin/reports`);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'File de modération' : 'Reports Queue'}
      </h1>

      <div className="space-y-3">
        {(reports ?? []).map((r) => (
          <Card key={r.id}>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="text-base">{r.reason}</CardTitle>
              <Badge variant="outline">{r.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-charcoal-muted">{r.description}</p>
              {r.status === 'pending' && (
                <div className="flex gap-2">
                  <form action={resolveReport}>
                    <input type="hidden" name="reportId" value={r.id} />
                    <input type="hidden" name="status" value="resolved" />
                    <Button type="submit" variant="default" size="sm">
                      {isFr ? 'Marquer résolu' : 'Resolve'}
                    </Button>
                  </form>
                  <form action={resolveReport}>
                    <input type="hidden" name="reportId" value={r.id} />
                    <input type="hidden" name="status" value="dismissed" />
                    <Button type="submit" variant="ghost" size="sm">
                      {isFr ? 'Classer sans suite' : 'Dismiss'}
                    </Button>
                  </form>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
