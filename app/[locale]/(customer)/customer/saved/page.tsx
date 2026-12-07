import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Link } from '@/lib/i18n/routing';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Bookmark, MapPin } from 'lucide-react';
import { revalidatePath } from 'next/cache';

export default async function SavedProfessionalsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['customer', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const { data: saved } = await supabase
    .from('saved_professionals')
    .select(
      `
      id,
      professional_profiles(id, business_name, slug, city, postal_code, region)
    `
    )
    .eq('customer_id', ctx.userId)
    .order('created_at', { ascending: false });

  async function removeSaved(formData: FormData) {
    'use server';
    const savedId = formData.get('savedId') as string;
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;
    await sb
      .from('saved_professionals')
      .delete()
      .eq('id', savedId)
      .eq('customer_id', user.id);
    revalidatePath(`/${locale}/customer/saved`);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Professionnels sauvegardés' : 'Saved Professionals'}
      </h1>

      {!saved || saved.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={isFr ? 'Aucun professionnel sauvegardé' : 'No saved professionals'}
          description={
            isFr
              ? 'Parcourez l’annuaire pour enregistrer vos artisans favoris.'
              : 'Browse the directory to save professionals for your upcoming projects.'
          }
          actionLabel={isFr ? 'Explorer l’annuaire' : 'Browse directory'}
          actionHref={`/${locale}/professionals`}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {saved.map((item) => {
            const prof = item.professional_profiles as unknown as {
              id: string;
              business_name: string;
              slug: string;
              city: string;
              postal_code: string;
              region: string;
            } | null;
            if (!prof) return null;
            return (
              <Card key={item.id}>
                <CardHeader>
                  <CardTitle>{prof.business_name}</CardTitle>
                  <p className="flex items-center gap-1 text-xs text-charcoal-muted">
                    <MapPin className="h-3.5 w-3.5 text-terracotta" />
                    {prof.city} ({prof.postal_code}) · {prof.region}
                  </p>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/professionals/${prof.slug}`}>
                      {isFr ? 'Voir la fiche' : 'View profile'}
                    </Link>
                  </Button>
                  <form action={removeSaved}>
                    <input type="hidden" name="savedId" value={item.id} />
                    <Button type="submit" variant="ghost" size="sm">
                      {isFr ? 'Retirer' : 'Remove'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
