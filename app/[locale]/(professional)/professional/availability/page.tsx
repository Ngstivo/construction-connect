import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { revalidatePath } from 'next/cache';

export default async function ProfessionalAvailabilityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['professional', 'admin'], locale);
  const isFr = locale === 'fr';
  const prof = ctx.professionalProfile;

  async function updateAvailability(formData: FormData) {
    'use server';
    const status = String(formData.get('availabilityStatus') || 'available');
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;
    await sb
      .from('professional_profiles')
      .update({ availability_status: status })
      .eq('user_id', user.id);
    revalidatePath(`/${locale}/professional/availability`);
  }

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Disponibilité' : 'Availability'}
      </h1>
      <Card>
        <CardHeader>
          <CardTitle>
            {isFr ? 'Statut actuel sur l’annuaire' : 'Current directory status'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!prof ? (
            <p className="text-sm text-charcoal-muted">
              {isFr
                ? 'Créez d’abord votre profil entreprise.'
                : 'Create your business profile first.'}
            </p>
          ) : (
            <form action={updateAvailability} className="space-y-4">
              <select
                name="availabilityStatus"
                defaultValue={prof.availability_status}
                className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
              >
                <option value="available">
                  {isFr ? 'Disponible pour de nouveaux chantiers' : 'Available'}
                </option>
                <option value="limited">
                  {isFr ? 'Disponibilité limitée' : 'Limited availability'}
                </option>
                <option value="unavailable">
                  {isFr ? 'Indisponible actuellement' : 'Unavailable'}
                </option>
              </select>
              <Button type="submit" variant="secondary">
                {isFr ? 'Mettre à jour' : 'Update availability'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
