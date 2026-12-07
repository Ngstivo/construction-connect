import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { VerificationUploadForm } from '@/components/forms/VerificationUploadForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function ProfessionalVerificationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['professional', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();
  const prof = ctx.professionalProfile;

  const { data: docs } = prof
    ? await supabase
        .from('professional_verification_documents')
        .select('*')
        .eq('professional_id', prof.id)
        .order('created_at', { ascending: false })
    : { data: [] };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-navy">
          {isFr ? 'Vérification professionnelle' : 'Business Verification'}
        </h1>
        {prof && (
          <Badge
            variant={
              prof.verification_status === 'approved'
                ? 'success'
                : prof.verification_status === 'rejected'
                  ? 'danger'
                  : 'warning'
            }
          >
            {prof.verification_status}
          </Badge>
        )}
      </div>

      {!prof ? (
        <Card>
          <CardContent className="p-6 text-sm text-charcoal-muted">
            {isFr
              ? 'Veuillez d’abord créer votre profil entreprise.'
              : 'Please create your business profile first.'}
          </CardContent>
        </Card>
      ) : (
        <>
          <VerificationUploadForm userId={ctx.userId} professionalId={prof.id} />

          <Card>
            <CardHeader>
              <CardTitle>
                {isFr ? 'Documents transmis' : 'Submitted documents'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {!docs || docs.length === 0 ? (
                <p className="text-sm text-charcoal-muted">
                  {isFr ? 'Aucun document déposé.' : 'No documents submitted yet.'}
                </p>
              ) : (
                docs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-navy">{doc.document_type}</p>
                      {doc.admin_notes && (
                        <p className="text-xs text-charcoal-muted">{doc.admin_notes}</p>
                      )}
                    </div>
                    <Badge variant="outline">{doc.review_status}</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
