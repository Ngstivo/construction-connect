import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { formatCurrencyEur } from '@/lib/utils';
import { MessageSquare, Euro, Clock } from 'lucide-react';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export default async function CustomerResponsesPage({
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
    .select('id, title')
    .eq('customer_id', ctx.userId)
    .is('deleted_at', null);

  const projectIds = (projects ?? []).map((p) => p.id);

  const { data: responses } =
    projectIds.length > 0
      ? await supabase
          .from('project_responses')
          .select(
            `
            *,
            projects(id, title),
            professional_profiles(id, business_name, slug, city, verification_status)
          `
          )
          .in('project_id', projectIds)
          .order('created_at', { ascending: false })
      : { data: [] };

  async function updateResponseStatus(formData: FormData) {
    'use server';
    const responseId = formData.get('responseId') as string;
    const status = formData.get('status') as 'shortlisted' | 'accepted' | 'declined';
    const sb = await createClient();
    await sb.from('project_responses').update({ status }).eq('id', responseId);
    revalidatePath(`/${locale}/customer/responses`);
  }

  async function startConversation(formData: FormData) {
    'use server';
    const projectId = formData.get('projectId') as string;
    const professionalId = formData.get('professionalId') as string;
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;

    const { data: existing } = await sb
      .from('conversations')
      .select('id')
      .eq('customer_id', user.id)
      .eq('professional_id', professionalId)
      .eq('project_id', projectId)
      .maybeSingle();

    if (existing) {
      redirect(`/${locale}/customer/messages?conversation=${existing.id}`);
    }

    const { data: created } = await sb
      .from('conversations')
      .insert({
        customer_id: user.id,
        professional_id: professionalId,
        project_id: projectId,
      })
      .select('id')
      .single();

    if (created) {
      redirect(`/${locale}/customer/messages?conversation=${created.id}`);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">
          {isFr ? 'Réponses & devis reçus' : 'Responses & Quotations'}
        </h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          {isFr
            ? 'Comparez les propositions des professionnels et contactez-les gratuitement.'
            : 'Compare proposals from professionals and message them for free.'}
        </p>
      </div>

      {!responses || responses.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={isFr ? 'Aucune réponse reçue' : 'No responses yet'}
          description={
            isFr
              ? 'Publiez un projet pour recevoir des propositions de professionnels qualifiés.'
              : 'Publish a project to receive proposals from active professionals.'
          }
          actionLabel={isFr ? 'Publier un projet' : 'Post a project'}
          actionHref={`/${locale}/customer/projects/new`}
        />
      ) : (
        <div className="grid gap-4">
          {responses.map((resp) => (
            <Card key={resp.id}>
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        resp.status === 'accepted'
                          ? 'success'
                          : resp.status === 'shortlisted'
                            ? 'secondary'
                            : 'outline'
                      }
                    >
                      {resp.status}
                    </Badge>
                    <span className="text-xs text-charcoal-muted">
                      {resp.projects?.title}
                    </span>
                  </div>
                  <CardTitle>
                    {resp.professional_profiles?.business_name}
                  </CardTitle>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-navy">
                  {resp.proposed_price !== null && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-cream-100 px-2.5 py-1">
                      <Euro className="h-3.5 w-3.5 text-terracotta" />
                      {formatCurrencyEur(resp.proposed_price, locale)}
                    </span>
                  )}
                  {resp.estimated_duration && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-cream-100 px-2.5 py-1 text-xs">
                      <Clock className="h-3.5 w-3.5 text-navy" />
                      {resp.estimated_duration}
                    </span>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="whitespace-pre-line text-sm text-charcoal">
                  {resp.message}
                </p>

                <div className="flex flex-wrap gap-2">
                  <form action={startConversation}>
                    <input type="hidden" name="projectId" value={resp.project_id} />
                    <input
                      type="hidden"
                      name="professionalId"
                      value={resp.professional_id}
                    />
                    <Button type="submit" variant="secondary" size="sm">
                      <MessageSquare className="h-4 w-4" />
                      {isFr ? 'Envoyer un message' : 'Message professional'}
                    </Button>
                  </form>

                  <form action={updateResponseStatus}>
                    <input type="hidden" name="responseId" value={resp.id} />
                    <input type="hidden" name="status" value="shortlisted" />
                    <Button type="submit" variant="outline" size="sm">
                      {isFr ? 'Présélectionner' : 'Shortlist'}
                    </Button>
                  </form>

                  <form action={updateResponseStatus}>
                    <input type="hidden" name="responseId" value={resp.id} />
                    <input type="hidden" name="status" value="accepted" />
                    <Button type="submit" variant="default" size="sm">
                      {isFr ? 'Accepter' : 'Accept'}
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
