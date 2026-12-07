import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { createNotification } from '@/lib/notifications/service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { revalidatePath } from 'next/cache';

export default async function AdminVerificationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireRole(['admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const { data: docs } = await supabase
    .from('professional_verification_documents')
    .select('*, professional_profiles(id, user_id, business_name, siret, verification_status)')
    .order('created_at', { ascending: false })
    .limit(50);

  async function reviewDocument(formData: FormData) {
    'use server';
    const docId = String(formData.get('docId'));
    const profId = String(formData.get('profId'));
    const profUserId = String(formData.get('profUserId'));
    const decision = String(formData.get('decision')) as 'approved' | 'rejected';

    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;

    const now = new Date().toISOString();

    await sb
      .from('professional_verification_documents')
      .update({
        review_status: decision,
        reviewed_by: user.id,
        reviewed_at: now,
      })
      .eq('id', docId);

    await sb
      .from('professional_profiles')
      .update({ verification_status: decision })
      .eq('id', profId);

    await sb.from('admin_audit_logs').insert({
      admin_id: user.id,
      action: `verification_${decision}`,
      entity_type: 'professional_profile',
      entity_id: profId,
      details: { docId, decision },
    });

    await createNotification({
      userId: profUserId,
      type: 'verification_updated',
      title:
        decision === 'approved'
          ? 'Vérification approuvée'
          : 'Vérification refusée',
      body:
        decision === 'approved'
          ? 'Votre badge de vérification professionnelle est désormais actif.'
          : 'Votre dossier de vérification nécessite une mise à jour.',
      relatedEntityType: 'professional_profile',
      relatedEntityId: profId,
      emailTemplate: 'verification_updated',
      emailVars: { status: decision },
    });

    revalidatePath(`/${locale}/admin/verifications`);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Vérifications professionnelles' : 'Professional Verifications'}
      </h1>

      <div className="space-y-4">
        {(docs ?? []).map((doc) => {
          const prof = doc.professional_profiles as {
            id: string;
            user_id: string;
            business_name: string;
            siret: string | null;
            verification_status: string;
          } | null;
          if (!prof) return null;

          return (
            <Card key={doc.id}>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle>{prof.business_name}</CardTitle>
                  <p className="text-xs text-charcoal-muted">
                    {doc.document_type} · SIRET: {prof.siret || 'N/A'}
                  </p>
                </div>
                <Badge variant="outline">{doc.review_status}</Badge>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <form action={reviewDocument}>
                  <input type="hidden" name="docId" value={doc.id} />
                  <input type="hidden" name="profId" value={prof.id} />
                  <input type="hidden" name="profUserId" value={prof.user_id} />
                  <input type="hidden" name="decision" value="approved" />
                  <Button type="submit" variant="default" size="sm">
                    {isFr ? 'Approuver' : 'Approve'}
                  </Button>
                </form>

                <form action={reviewDocument}>
                  <input type="hidden" name="docId" value={doc.id} />
                  <input type="hidden" name="profId" value={prof.id} />
                  <input type="hidden" name="profUserId" value={prof.user_id} />
                  <input type="hidden" name="decision" value="rejected" />
                  <Button type="submit" variant="destructive" size="sm">
                    {isFr ? 'Refuser' : 'Reject'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
