import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { revalidatePath } from 'next/cache';

export default async function AdminUsersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  await requireRole(['admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  let query = supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (sp.q) {
    const q = sp.q.trim();
    query = query.or(
      `email.ilike.%${q}%,first_name.ilike.%${q}%,last_name.ilike.%${q}%`
    );
  }

  const { data: users } = await query;

  async function toggleUserStatus(formData: FormData) {
    'use server';
    const targetId = String(formData.get('userId'));
    const nextStatus = String(formData.get('nextStatus')) as 'active' | 'suspended';
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;

    await sb
      .from('profiles')
      .update({ account_status: nextStatus })
      .eq('id', targetId);

    await sb.from('admin_audit_logs').insert({
      admin_id: user.id,
      action: nextStatus === 'suspended' ? 'suspend_user' : 'restore_user',
      entity_type: 'profile',
      entity_id: targetId,
      details: { nextStatus },
    });

    revalidatePath(`/${locale}/admin/users`);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Gestion des utilisateurs' : 'User Management'}
      </h1>

      <form method="GET" className="flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={sp.q ?? ''}
          placeholder={isFr ? 'Rechercher par nom ou e-mail...' : 'Search by name or email...'}
          className="h-10 flex-1 max-w-md rounded-lg border border-input px-3 text-sm bg-white"
        />
        <Button type="submit" variant="default" size="sm">
          {isFr ? 'Rechercher' : 'Search'}
        </Button>
      </form>

      <div className="space-y-3">
        {(users ?? []).map((u) => (
          <Card key={u.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-navy">
                    {u.first_name} {u.last_name}
                  </p>
                  <Badge variant="outline">{u.role}</Badge>
                  <Badge
                    variant={u.account_status === 'active' ? 'success' : 'danger'}
                  >
                    {u.account_status}
                  </Badge>
                </div>
                <p className="text-xs text-charcoal-muted">{u.email}</p>
              </div>

              {u.role !== 'admin' && (
                <form action={toggleUserStatus}>
                  <input type="hidden" name="userId" value={u.id} />
                  <input
                    type="hidden"
                    name="nextStatus"
                    value={u.account_status === 'active' ? 'suspended' : 'active'}
                  />
                  <Button
                    type="submit"
                    variant={u.account_status === 'active' ? 'destructive' : 'outline'}
                    size="sm"
                  >
                    {u.account_status === 'active'
                      ? isFr
                        ? 'Suspendre'
                        : 'Suspend'
                      : isFr
                        ? 'Restaurer'
                        : 'Restore'}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
