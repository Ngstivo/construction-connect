'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import { projectResponseSchema } from '@/lib/validation/project';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export function ProjectResponseForm({
  projectId,
  professionalId,
}: {
  projectId: string;
  professionalId: string;
}) {
  const locale = useLocale();
  const isFr = locale === 'fr';
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [proposedPrice, setProposedPrice] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = projectResponseSchema.safeParse({
      projectId,
      message,
      proposedPrice: proposedPrice ? Number(proposedPrice) : null,
      estimatedDuration: estimatedDuration || null,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'Validation error');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from('project_responses').insert({
        project_id: parsed.data.projectId,
        professional_id: professionalId,
        message: parsed.data.message,
        proposed_price: parsed.data.proposedPrice ?? null,
        estimated_duration: parsed.data.estimatedDuration ?? null,
        status: 'pending',
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success(
        isFr ? 'Proposition envoyée au client !' : 'Proposal sent to customer!'
      );
      setOpen(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        {isFr ? 'Envoyer une proposition / devis' : 'Submit proposal / quote'}
      </Button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-3 rounded-xl border border-border bg-cream p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>{isFr ? 'Montant estimé (€)' : 'Proposed price (€)'}</Label>
          <Input
            type="number"
            min={0}
            value={proposedPrice}
            onChange={(e) => setProposedPrice(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label>{isFr ? 'Délai estimé' : 'Estimated duration'}</Label>
          <Input
            value={estimatedDuration}
            onChange={(e) => setEstimatedDuration(e.target.value)}
            placeholder={isFr ? 'Ex : 2 semaines' : 'e.g. 2 weeks'}
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label>{isFr ? 'Message au client *' : 'Message to customer *'}</Label>
        <Textarea
          required
          minLength={20}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            isFr
              ? 'Présentez votre approche, vos disponibilités et ce qui est inclus dans votre estimation...'
              : 'Describe your approach, availability, and what is included in your estimate...'
          }
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit" variant="secondary" size="sm" disabled={loading}>
          {loading
            ? isFr
              ? 'Envoi...'
              : 'Sending...'
            : isFr
              ? 'Envoyer la proposition'
              : 'Send proposal'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setOpen(false)}
        >
          {isFr ? 'Annuler' : 'Cancel'}
        </Button>
      </div>
    </form>
  );
}
