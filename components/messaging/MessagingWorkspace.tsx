'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import { messageSchema } from '@/lib/validation/messaging';
import type { Conversation, Message } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { MessageSquare, Send, Flag } from 'lucide-react';
import { toast } from 'sonner';

export interface ConversationWithMeta extends Conversation {
  otherPartyName: string;
  projectTitle?: string | null;
}

export function MessagingWorkspace({
  currentUserId,
  initialConversations,
  initialSelectedId,
}: {
  currentUserId: string;
  initialConversations: ConversationWithMeta[];
  initialSelectedId?: string;
}) {
  const locale = useLocale();
  const isFr = locale === 'fr';
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId ?? initialConversations[0]?.id ?? null
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!selectedId) return;
    const supabase = createClient();

    async function loadMessages() {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', selectedId)
        .order('created_at', { ascending: true });

      setMessages(data ?? []);

      // Mark unread messages from the other party as read
      await supabase
        .from('messages')
        .update({ read_at: new Date().toISOString() })
        .eq('conversation_id', selectedId)
        .neq('sender_id', currentUserId)
        .is('read_at', null);
    }

    loadMessages();

    const channel = supabase
      .channel(`conv:${selectedId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${selectedId}`,
        },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) =>
            prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedId, currentUserId]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) return;

    const parsed = messageSchema.safeParse({ conversationId: selectedId, body });
    if (!parsed.success) {
      toast.error(isFr ? 'Message invalide.' : 'Invalid message.');
      return;
    }

    setSending(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: parsed.data.conversationId,
          sender_id: currentUserId,
          body: parsed.data.body,
        })
        .select('*')
        .single();

      if (error) {
        toast.error(error.message);
        return;
      }

      if (data) {
        setMessages((prev) =>
          prev.some((m) => m.id === data.id) ? prev : [...prev, data]
        );
      }
      setBody('');
    } finally {
      setSending(false);
    }
  }

  async function handleReportConversation() {
    if (!selectedId) return;
    const reason = window.prompt(
      isFr
        ? 'Décrivez la raison du signalement (min. 10 caractères) :'
        : 'Describe the reason for reporting (min. 10 characters):'
    );
    if (!reason || reason.trim().length < 10) return;

    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reason: 'harassment',
        description: `[Conversation ${selectedId}] ${reason.trim()}`,
      }),
    });

    if (res.ok) {
      toast.success(isFr ? 'Signalement envoyé.' : 'Report submitted.');
    } else {
      toast.error(isFr ? 'Erreur lors du signalement.' : 'Report failed.');
    }
  }

  if (initialConversations.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title={isFr ? 'Aucune conversation' : 'No conversations yet'}
        description={
          isFr
            ? 'Les conversations s’ouvrent dès qu’un échange démarre autour d’un projet ou d’un devis.'
            : 'Conversations appear once you contact a professional or respond to a project.'
        }
      />
    );
  }

  const activeConv = initialConversations.find((c) => c.id === selectedId);

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <Card className="lg:col-span-4 p-3 space-y-1 max-h-[600px] overflow-y-auto">
        {initialConversations.map((conv) => (
          <button
            key={conv.id}
            type="button"
            onClick={() => setSelectedId(conv.id)}
            className={`w-full rounded-lg p-3 text-left transition-colors ${
              conv.id === selectedId
                ? 'bg-navy text-white'
                : 'hover:bg-cream-100 text-navy'
            }`}
          >
            <p className="text-sm font-semibold truncate">{conv.otherPartyName}</p>
            {conv.projectTitle && (
              <p
                className={`text-xs truncate ${
                  conv.id === selectedId ? 'text-navy-100' : 'text-charcoal-muted'
                }`}
              >
                {conv.projectTitle}
              </p>
            )}
          </button>
        ))}
      </Card>

      <Card className="lg:col-span-8 flex flex-col h-[600px]">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <p className="font-semibold text-navy">{activeConv?.otherPartyName}</p>
            {activeConv?.projectTitle && (
              <p className="text-xs text-charcoal-muted">{activeConv.projectTitle}</p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={handleReportConversation}>
            <Flag className="h-3.5 w-3.5" />
            {isFr ? 'Signaler' : 'Report'}
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => {
            const mine = msg.sender_id === currentUserId;
            return (
              <div
                key={msg.id}
                className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[78%] rounded-xl px-4 py-2.5 text-sm ${
                    mine
                      ? 'bg-navy text-white'
                      : 'border border-border bg-cream text-charcoal'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.body}</p>
                  <p
                    className={`mt-1 text-[10px] ${
                      mine ? 'text-navy-200' : 'text-charcoal-muted'
                    }`}
                  >
                    {new Date(msg.created_at).toLocaleTimeString(locale, {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSend}
          className="flex gap-2 border-t border-border p-3 bg-white rounded-b-xl"
        >
          <Input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={
              isFr ? 'Écrivez votre message...' : 'Write your message...'
            }
          />
          <Button type="submit" variant="secondary" disabled={sending}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}
