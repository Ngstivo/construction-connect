import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { getTradeCategories } from '@/lib/marketplace/queries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { revalidatePath } from 'next/cache';

export default async function ProfessionalServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['professional', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();
  const categories = await getTradeCategories();
  const prof = ctx.professionalProfile;

  const { data: listings } = prof
    ? await supabase
        .from('service_listings')
        .select('*, trade_categories(name, name_fr)')
        .eq('professional_id', prof.id)
        .order('created_at', { ascending: false })
    : { data: [] };

  async function createListing(formData: FormData) {
    'use server';
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;
    const { data: p } = await sb
      .from('professional_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();
    if (!p) return;

    await sb.from('service_listings').insert({
      professional_id: p.id,
      category_id: String(formData.get('categoryId')),
      title: String(formData.get('title')),
      description: String(formData.get('description')),
      starting_price: formData.get('startingPrice')
        ? Number(formData.get('startingPrice'))
        : null,
      price_type: String(formData.get('priceType') || 'quote'),
      is_published: true,
    });
    revalidatePath(`/${locale}/professional/services`);
  }

  async function deleteListing(formData: FormData) {
    'use server';
    const id = String(formData.get('id'));
    const sb = await createClient();
    await sb.from('service_listings').delete().eq('id', id);
    revalidatePath(`/${locale}/professional/services`);
  }

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Mes prestations & services' : 'My Service Listings'}
      </h1>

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
          <Card>
            <CardHeader>
              <CardTitle>{isFr ? 'Ajouter un service' : 'Add service listing'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createListing} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>{isFr ? 'Titre *' : 'Title *'}</Label>
                    <Input name="title" required minLength={5} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>{isFr ? 'Catégorie *' : 'Category *'}</Label>
                    <select
                      name="categoryId"
                      className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {isFr ? c.name_fr : c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>{isFr ? 'À partir de (€)' : 'Starting price (€)'}</Label>
                    <Input name="startingPrice" type="number" min={0} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>{isFr ? 'Type de tarif' : 'Price type'}</Label>
                    <select
                      name="priceType"
                      className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
                    >
                      <option value="quote">{isFr ? 'Sur devis' : 'Quote'}</option>
                      <option value="fixed">{isFr ? 'Forfait' : 'Fixed'}</option>
                      <option value="hourly">{isFr ? 'Horaire' : 'Hourly'}</option>
                      <option value="daily">{isFr ? 'Journalier' : 'Daily'}</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>{isFr ? 'Description *' : 'Description *'}</Label>
                  <Textarea name="description" required minLength={20} rows={3} />
                </div>
                <Button type="submit" variant="secondary">
                  {isFr ? 'Publier le service' : 'Publish listing'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            {(listings ?? []).map((item) => (
              <Card key={item.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                  <div className="space-y-1">
                    <Badge variant="secondary">
                      {isFr
                        ? item.trade_categories?.name_fr
                        : item.trade_categories?.name}
                    </Badge>
                    <CardTitle>{item.title}</CardTitle>
                  </div>
                  <form action={deleteListing}>
                    <input type="hidden" name="id" value={item.id} />
                    <Button type="submit" variant="ghost" size="sm">
                      {isFr ? 'Supprimer' : 'Delete'}
                    </Button>
                  </form>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-charcoal-muted">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
