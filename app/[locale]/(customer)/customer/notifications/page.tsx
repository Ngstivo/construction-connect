import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Bell } from 'lucide-react';
import { revalidatePath } from 'next/cache';

export default async function CustomerNotificationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['customer', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', ctx.userId)
    .order('created_at', { ascending: false })
    .limit(50);

  async function markRead(formData: FormData) {
    'use server';
    const notifId = formData.get('notifId') as string;
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;
    await sb
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('id', notifId)
      .eq('user_id', user.id);
    revalidatePath(`/${locale}/customer/notifications`);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Notifications' : 'Notifications'}
      </h1>

      {!notifications || notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={isFr ? 'Aucune notification' : 'No notifications'}
          description={
            isFr
              ? 'Vous serez notifié ici des nouvelles réponses et messages.'
              : 'You will be notified here of new project responses and messages.'
          }
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card key={n.id} className={n.read_at ? 'opacity-75' : 'border-terracotta/50'}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-navy">{n.title}</p>
                    {!n.read_at && (
                      <Badge variant="secondary">{isFr ? 'Nouveau' : 'New'}</Badge>
                    )}
                  </div>
                  <p className="text-sm text-charcoal-muted">{n.body}</p>
                </div>
                {!n.read_at && (
                  <form action={markRead}>
                    <input type="hidden" name="notifId" value={n.id} />
                    <Button type="submit" variant="outline" size="sm">
                      {isFr ? 'Marquer lu' : 'Mark read'}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
