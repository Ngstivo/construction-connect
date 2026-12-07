import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import {
  MessagingWorkspace,
  type ConversationWithMeta,
} from '@/components/messaging/MessagingWorkspace';

export default async function CustomerMessagesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ conversation?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const ctx = await requireRole(['customer', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const { data: convos } = await supabase
    .from('conversations')
    .select('*, professional_profiles(business_name), projects(title)')
    .eq('customer_id', ctx.userId)
    .order('updated_at', { ascending: false });

  const mapped: ConversationWithMeta[] = (convos ?? []).map((c) => ({
    ...c,
    otherPartyName:
      (c.professional_profiles as { business_name?: string } | null)
        ?.business_name ?? 'Professionnel',
    projectTitle: (c.projects as { title?: string } | null)?.title ?? null,
  }));

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Messagerie' : 'Messages'}
      </h1>
      <MessagingWorkspace
        currentUserId={ctx.userId}
        initialConversations={mapped}
        initialSelectedId={sp.conversation}
      />
    </div>
  );
}
