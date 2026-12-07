import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { revalidatePath } from 'next/cache';

export default async function AdminReviewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireRole(['admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const { data: reviews } = await supabase
    .from('reviews')
    .select('*, professional_profiles(business_name)')
    .order('created_at', { ascending: false })
    .limit(50);

  async function moderateReview(formData: FormData) {
    'use server';
    const reviewId = String(formData.get('reviewId'));
    const status = String(formData.get('status')) as 'published' | 'rejected';
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;

    await sb.from('reviews').update({ status }).eq('id', reviewId);
    await sb.from('admin_audit_logs').insert({
      admin_id: user.id,
      action: `review_${status}`,
      entity_type: 'review',
      entity_id: reviewId,
      details: { status },
    });
    revalidatePath(`/${locale}/admin/reviews`);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Modération des avis' : 'Review Moderation'}
      </h1>
      <div className="space-y-3">
        {(reviews ?? []).map((r) => (
          <Card key={r.id}>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="text-base">
                {(r.professional_profiles as { business_name?: string } | null)?.business_name} ·{' '}
                {r.rating}/5
              </CardTitle>
              <Badge variant="outline">{r.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-charcoal-muted">{r.comment}</p>
              <div className="flex gap-2">
                <form action={moderateReview}>
                  <input type="hidden" name="reviewId" value={r.id} />
                  <input type="hidden" name="status" value="published" />
                  <Button type="submit" variant="default" size="sm">
                    {isFr ? 'Publier' : 'Publish'}
                  </Button>
                </form>
                <form action={moderateReview}>
                  <input type="hidden" name="reviewId" value={r.id} />
                  <input type="hidden" name="status" value="rejected" />
                  <Button type="submit" variant="destructive" size="sm">
                    {isFr ? 'Rejeter' : 'Reject'}
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
