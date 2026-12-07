import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { FileText } from 'lucide-react';
import { revalidatePath } from 'next/cache';

export default async function ProfessionalResponsesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['professional', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();
  const prof = ctx.professionalProfile;

  const { data: responses } = prof
    ? await supabase
        .from('project_responses')
        .select('*, projects(id, title, city, postal_code)')
        .eq('professional_id', prof.id)
        .order('created_at', { ascending: false })
    : { data: [] };

  async function withdrawResponse(formData: FormData) {
    'use server';
    const id = String(formData.get('id'));
    const sb = await createClient();
    await sb
      .from('project_responses')
      .update({ status: 'withdrawn' })
      .eq('id', id);
    revalidatePath(`/${locale}/professional/responses`);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Mes propositions envoyées' : 'My Submitted Responses'}
      </h1>

      {!responses || responses.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={isFr ? 'Aucune proposition envoyée' : 'No responses yet'}
          description={
            isFr
              ? 'Parcourez les projets disponibles pour envoyer votre première proposition.'
              : 'Browse available projects to submit your first proposal.'
          }
          actionLabel={isFr ? 'Voir les projets' : 'Browse projects'}
          actionHref={`/${locale}/professional/projects`}
        />
      ) : (
        <div className="grid gap-4">
          {responses.map((r) => (
            <Card key={r.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <Badge variant="outline">{r.status}</Badge>
                  <CardTitle className="mt-2">{r.projects?.title}</CardTitle>
                </div>
                {r.status === 'pending' && (
                  <form action={withdrawResponse}>
                    <input type="hidden" name="id" value={r.id} />
                    <Button type="submit" variant="ghost" size="sm">
                      {isFr ? 'Retirer' : 'Withdraw'}
                    </Button>
                  </form>
                )}
              </CardHeader>
              <CardContent>
                <p className="text-sm text-charcoal-muted">{r.message}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
