'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import { professionalProfileSchema } from '@/lib/validation/professional';
import { FRENCH_REGIONS } from '@/lib/constants/marketplace';
import { slugify } from '@/lib/utils';
import type { ProfessionalProfile, TradeCategory } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

interface ProfessionalProfileFormProps {
  userId: string;
  categories: TradeCategory[];
  initialProfile: ProfessionalProfile | null;
  initialCategoryIds: string[];
}

export function ProfessionalProfileForm({
  userId,
  categories,
  initialProfile,
  initialCategoryIds,
}: ProfessionalProfileFormProps) {
  const locale = useLocale();
  const isFr = locale === 'fr';
  const router = useRouter();

  const [businessName, setBusinessName] = useState(
    initialProfile?.business_name ?? ''
  );
  const [businessDescription, setBusinessDescription] = useState(
    initialProfile?.business_description ?? ''
  );
  const [businessType, setBusinessType] = useState<
    'artisan' | 'auto_entrepreneur' | 'sarl' | 'sas' | 'eurl' | 'other'
  >(initialProfile?.business_type ?? 'artisan');
  const [siret, setSiret] = useState(initialProfile?.siret ?? '');
  const [siren, setSiren] = useState(initialProfile?.siren ?? '');
  const [city, setCity] = useState(initialProfile?.city ?? '');
  const [postalCode, setPostalCode] = useState(initialProfile?.postal_code ?? '');
  const [department, setDepartment] = useState(initialProfile?.department ?? '');
  const [region, setRegion] = useState(
    initialProfile?.region ?? FRENCH_REGIONS[7]
  );
  const [phone, setPhone] = useState(initialProfile?.phone ?? '');
  const [website, setWebsite] = useState(initialProfile?.website ?? '');
  const [yearsOfExperience, setYearsOfExperience] = useState(
    initialProfile?.years_of_experience?.toString() ?? ''
  );
  const [selectedCategoryIds, setSelectedCategoryIds] =
    useState<string[]>(initialCategoryIds);
  const [loading, setLoading] = useState(false);

  function toggleCategory(id: string) {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = professionalProfileSchema.safeParse({
      businessName,
      businessDescription,
      businessType,
      siret: siret || null,
      siren: siren || null,
      city,
      postalCode,
      department,
      region,
      phone: phone || null,
      website: website || null,
      yearsOfExperience: yearsOfExperience ? Number(yearsOfExperience) : null,
      availabilityStatus: initialProfile?.availability_status ?? 'available',
      categoryIds: selectedCategoryIds,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'Validation error');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const baseSlug = slugify(parsed.data.businessName) || 'entreprise';
      const slug = initialProfile?.slug || `${baseSlug}-${userId.slice(0, 6)}`;

      const payload = {
        user_id: userId,
        business_name: parsed.data.businessName,
        slug,
        business_description: parsed.data.businessDescription,
        business_type: parsed.data.businessType,
        siret: parsed.data.siret || null,
        siren: parsed.data.siren || null,
        city: parsed.data.city,
        postal_code: parsed.data.postalCode,
        department: parsed.data.department,
        region: parsed.data.region,
        phone: parsed.data.phone || null,
        website: parsed.data.website || null,
        years_of_experience: parsed.data.yearsOfExperience ?? null,
      };

      let profId = initialProfile?.id;
      if (profId) {
        const { error } = await supabase
          .from('professional_profiles')
          .update(payload)
          .eq('id', profId)
          .eq('user_id', userId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('professional_profiles')
          .insert(payload)
          .select('id')
          .single();
        if (error || !data) throw error;
        profId = data.id;
      }

      // Sync multiple trade categories (no artificial tier limits)
      await supabase
        .from('professional_categories')
        .delete()
        .eq('professional_id', profId);

      if (parsed.data.categoryIds.length > 0) {
        await supabase.from('professional_categories').insert(
          parsed.data.categoryIds.map((categoryId) => ({
            professional_id: profId!,
            category_id: categoryId,
          }))
        );
      }

      toast.success(
        isFr ? 'Profil entreprise enregistré.' : 'Business profile saved.'
      );
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error(
        isFr
          ? 'Erreur lors de l’enregistrement du profil.'
          : 'Error saving business profile.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {isFr ? 'Profil de votre entreprise' : 'Business Profile'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="businessName">
                {isFr ? 'Raison sociale / Nom commercial *' : 'Business name *'}
              </Label>
              <Input
                id="businessName"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="businessType">
                {isFr ? 'Forme juridique *' : 'Business type *'}
              </Label>
              <select
                id="businessType"
                value={businessType}
                onChange={(e) =>
                  setBusinessType(
                    e.target.value as
                      | 'artisan'
                      | 'auto_entrepreneur'
                      | 'sarl'
                      | 'sas'
                      | 'eurl'
                      | 'other'
                  )
                }
                className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
              >
                <option value="artisan">Artisan</option>
                <option value="auto_entrepreneur">Micro-entreprise / Auto-entrepreneur</option>
                <option value="sarl">SARL</option>
                <option value="sas">SAS / SASU</option>
                <option value="eurl">EURL</option>
                <option value="other">{isFr ? 'Autre' : 'Other'}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="years">
                {isFr ? 'Années d’expérience' : 'Years of experience'}
              </Label>
              <Input
                id="years"
                type="number"
                min={0}
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="siret">SIRET (14 chiffres)</Label>
              <Input
                id="siret"
                value={siret}
                onChange={(e) => setSiret(e.target.value)}
                placeholder="12345678900012"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="siren">SIREN (9 chiffres)</Label>
              <Input
                id="siren"
                value={siren}
                onChange={(e) => setSiren(e.target.value)}
                placeholder="123456789"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="description">
                {isFr ? 'Présentation de vos services *' : 'Business description *'}
              </Label>
              <Textarea
                id="description"
                rows={4}
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="city">{isFr ? 'Ville *' : 'City *'}</Label>
              <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="postalCode">
                {isFr ? 'Code postal *' : 'Postal code *'}
              </Label>
              <Input
                id="postalCode"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="department">
                {isFr ? 'Département *' : 'Department *'}
              </Label>
              <Input
                id="department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="region">{isFr ? 'Région *' : 'Region *'}</Label>
              <select
                id="region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
              >
                {FRENCH_REGIONS.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">{isFr ? 'Téléphone pro' : 'Business phone'}</Label>
              <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="website">{isFr ? 'Site web' : 'Website'}</Label>
              <Input
                id="website"
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>
              {isFr
                ? 'Corps de métier (sélection multiple sans limite) *'
                : 'Trade categories (select multiple without limits) *'}
            </Label>
            <div className="grid gap-2 sm:grid-cols-3">
              {categories.map((cat) => {
                const checked = selectedCategoryIds.includes(cat.id);
                return (
                  <label
                    key={cat.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      checked
                        ? 'border-navy bg-navy-50 text-navy'
                        : 'border-border bg-white text-charcoal-muted'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCategory(cat.id)}
                    />
                    <span>{isFr ? cat.name_fr : cat.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <Button type="submit" variant="secondary" disabled={loading}>
            {loading
              ? isFr
                ? 'Enregistrement...'
                : 'Saving...'
              : isFr
                ? 'Enregistrer le profil'
                : 'Save business profile'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
