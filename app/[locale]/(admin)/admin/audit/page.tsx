import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function AdminAuditPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireRole(['admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const { data: logs } = await supabase
    .from('admin_audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Journal d’audit administratif' : 'Admin Audit Logs'}
      </h1>
      <div className="space-y-2">
        {(logs ?? []).map((log) => (
          <Card key={log.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 text-sm">
              <div className="space-y-0.5">
                <p className="font-semibold text-navy">{log.action}</p>
                <p className="text-xs text-charcoal-muted">
                  {log.entity_type} · {log.entity_id ?? '—'}
                </p>
              </div>
              <Badge variant="outline">
                {new Date(log.created_at).toLocaleString(locale)}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
