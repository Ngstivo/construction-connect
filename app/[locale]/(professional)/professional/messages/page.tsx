import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import {
  MessagingWorkspace,
  type ConversationWithMeta,
} from '@/components/messaging/MessagingWorkspace';

export default async function ProfessionalMessagesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ conversation?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const ctx = await requireRole(['professional', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();
  const prof = ctx.professionalProfile;

  const { data: convos } = prof
    ? await supabase
        .from('conversations')
        .select('*, profiles(first_name, last_name), projects(title)')
        .eq('professional_id', prof.id)
        .order('updated_at', { ascending: false })
    : { data: [] };

  const mapped: ConversationWithMeta[] = (convos ?? []).map((c) => {
    const cust = c.profiles as { first_name?: string; last_name?: string } | null;
    const name = cust
      ? `${cust.first_name ?? ''} ${cust.last_name ?? ''}`.trim()
      : 'Client';
    return {
      ...c,
      otherPartyName: name || 'Client',
      projectTitle: (c.projects as { title?: string } | null)?.title ?? null,
    };
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Messagerie clients' : 'Customer Messages'}
      </h1>
      <MessagingWorkspace
        currentUserId={ctx.userId}
        initialConversations={mapped}
        initialSelectedId={sp.conversation}
      />
    </div>
  );
}
