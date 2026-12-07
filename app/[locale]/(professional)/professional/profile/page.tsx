import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { getTradeCategories } from '@/lib/marketplace/queries';
import { FRENCH_REGIONS } from '@/lib/constants/marketplace';
import { ProfessionalProfileForm } from '@/components/forms/ProfessionalProfileForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { revalidatePath } from 'next/cache';

export default async function ProfessionalProfilePage({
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

  const [{ data: profCats }, { data: areas }] = prof
    ? await Promise.all([
        supabase
          .from('professional_categories')
          .select('category_id')
          .eq('professional_id', prof.id),
        supabase
          .from('service_areas')
          .select('*')
          .eq('professional_id', prof.id)
          .order('created_at', { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }];

  async function addServiceArea(formData: FormData) {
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

    await sb.from('service_areas').insert({
      professional_id: p.id,
      city: String(formData.get('city') || ''),
      postal_code: String(formData.get('postalCode') || '') || null,
      department: String(formData.get('department') || ''),
      region: String(formData.get('region') || ''),
      coverage_radius_km: Number(formData.get('radiusKm')) || 30,
    });
    revalidatePath(`/${locale}/professional/profile`);
  }

  async function removeServiceArea(formData: FormData) {
    'use server';
    const areaId = String(formData.get('areaId') || '');
    const sb = await createClient();
    await sb.from('service_areas').delete().eq('id', areaId);
    revalidatePath(`/${locale}/professional/profile`);
  }

  return (
    <div className="max-w-4xl space-y-8">
      <ProfessionalProfileForm
        userId={ctx.userId}
        categories={categories}
        initialProfile={prof}
        initialCategoryIds={(profCats ?? []).map((c) => c.category_id)}
      />

      {prof && (
        <Card>
          <CardHeader>
            <CardTitle>
              {isFr ? 'Zones d’intervention' : 'Service Areas'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <form action={addServiceArea} className="grid gap-3 sm:grid-cols-5">
              <div className="space-y-1">
                <Label>{isFr ? 'Ville *' : 'City *'}</Label>
                <Input name="city" required placeholder="Paris" />
              </div>
              <div className="space-y-1">
                <Label>{isFr ? 'Code postal' : 'Postal code'}</Label>
                <Input name="postalCode" placeholder="75001" />
              </div>
              <div className="space-y-1">
                <Label>{isFr ? 'Département *' : 'Department *'}</Label>
                <Input name="department" required placeholder="Paris (75)" />
              </div>
              <div className="space-y-1">
                <Label>{isFr ? 'Région *' : 'Region *'}</Label>
                <select
                  name="region"
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-2 text-sm"
                >
                  {FRENCH_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end gap-2">
                <Input
                  name="radiusKm"
                  type="number"
                  defaultValue={30}
                  min={5}
                  max={500}
                  className="w-20"
                  title="km"
                />
                <Button type="submit" variant="default" size="sm">
                  {isFr ? 'Ajouter' : 'Add'}
                </Button>
              </div>
            </form>

            {areas && areas.length > 0 && (
              <div className="space-y-2">
                {areas.map((area) => (
                  <div
                    key={area.id}
                    className="flex items-center justify-between rounded-lg border border-border px-4 py-2.5 text-sm"
                  >
                    <span>
                      <strong>{area.city}</strong>{' '}
                      {area.postal_code ? `(${area.postal_code})` : ''} ·{' '}
                      {area.department}, {area.region} — {area.coverage_radius_km} km
                    </span>
                    <form action={removeServiceArea}>
                      <input type="hidden" name="areaId" value={area.id} />
                      <Button type="submit" variant="ghost" size="sm">
                        {isFr ? 'Supprimer' : 'Remove'}
                      </Button>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
