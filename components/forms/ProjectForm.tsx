'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import { projectSchema } from '@/lib/validation/project';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  FRENCH_REGIONS,
  MAX_UPLOAD_SIZE_BYTES,
} from '@/lib/constants/marketplace';
import type { Project, TradeCategory } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

interface ProjectFormProps {
  userId: string;
  categories: TradeCategory[];
  initialProject?: Project;
}

export function ProjectForm({
  userId,
  categories,
  initialProject,
}: ProjectFormProps) {
  const locale = useLocale();
  const isFr = locale === 'fr';
  const router = useRouter();

  const [title, setTitle] = useState(initialProject?.title ?? '');
  const [categoryId, setCategoryId] = useState(
    initialProject?.category_id ?? categories[0]?.id ?? ''
  );
  const [description, setDescription] = useState(initialProject?.description ?? '');
  const [city, setCity] = useState(initialProject?.city ?? '');
  const [postalCode, setPostalCode] = useState(initialProject?.postal_code ?? '');
  const [department, setDepartment] = useState(initialProject?.department ?? '');
  const [region, setRegion] = useState(
    initialProject?.region ?? FRENCH_REGIONS[7]
  );
  const [budgetMin, setBudgetMin] = useState(
    initialProject?.budget_min?.toString() ?? ''
  );
  const [budgetMax, setBudgetMax] = useState(
    initialProject?.budget_max?.toString() ?? ''
  );
  const [budgetType, setBudgetType] = useState<'fixed' | 'estimate' | 'hourly'>(
    initialProject?.budget_type ?? 'estimate'
  );
  const [preferredStartDate, setPreferredStartDate] = useState(
    initialProject?.preferred_start_date ?? ''
  );
  const [urgency, setUrgency] = useState<
    'urgent' | 'within_1_month' | 'within_3_months' | 'flexible'
  >(initialProject?.urgency ?? 'flexible');
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  async function submitProject(targetStatus: 'draft' | 'published') {
    if (
      targetStatus === 'published' &&
      !window.confirm(
        isFr
          ? 'Confirmer la publication de ce projet ? Il sera visible par les professionnels éligibles.'
          : 'Confirm publishing this project? It will be visible to eligible professionals.'
      )
    ) {
      return;
    }

    const parsed = projectSchema.safeParse({
      title,
      categoryId,
      description,
      city,
      postalCode,
      department,
      region,
      budgetMin: budgetMin ? Number(budgetMin) : null,
      budgetMax: budgetMax ? Number(budgetMax) : null,
      budgetType,
      preferredStartDate: preferredStartDate || null,
      urgency,
      status: targetStatus,
    });

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Validation error';
      toast.error(firstError);
      return;
    }

    for (const file of files) {
      if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as typeof ALLOWED_IMAGE_MIME_TYPES[number])) {
        toast.error(
          isFr
            ? `Format non autorisé (${file.name}). Utilisez JPEG, PNG ou WebP.`
            : `Unsupported file type (${file.name}). Use JPEG, PNG, or WebP.`
        );
        return;
      }
      if (file.size > MAX_UPLOAD_SIZE_BYTES) {
        toast.error(
          isFr
            ? `Fichier trop volumineux (${file.name}, max 10 Mo).`
            : `File too large (${file.name}, max 10 MB).`
        );
        return;
      }
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const payload = {
        customer_id: userId,
        category_id: parsed.data.categoryId,
        title: parsed.data.title,
        description: parsed.data.description,
        city: parsed.data.city,
        postal_code: parsed.data.postalCode,
        department: parsed.data.department,
        region: parsed.data.region,
        budget_min: parsed.data.budgetMin ?? null,
        budget_max: parsed.data.budgetMax ?? null,
        budget_type: parsed.data.budgetType,
        preferred_start_date: parsed.data.preferredStartDate ?? null,
        urgency: parsed.data.urgency,
        status: targetStatus,
        published_at:
          targetStatus === 'published' ? new Date().toISOString() : null,
      };

      let projectId = initialProject?.id;
      if (projectId) {
        const { error } = await supabase
          .from('projects')
          .update(payload)
          .eq('id', projectId)
          .eq('customer_id', userId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('projects')
          .insert(payload)
          .select('id')
          .single();
        if (error || !data) throw error;
        projectId = data.id;
      }

      // Upload optional private project attachments
      for (const file of files) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const storagePath = `${userId}/${projectId}/${Date.now()}-${safeName}`;
        const { error: uploadErr } = await supabase.storage
          .from('project-attachments')
          .upload(storagePath, file, { contentType: file.type });
        if (uploadErr) throw uploadErr;

        await supabase.from('project_attachments').insert({
          project_id: projectId,
          uploaded_by: userId,
          storage_path: storagePath,
          file_name: file.name,
          mime_type: file.type,
          file_size: file.size,
        });
      }

      toast.success(
        targetStatus === 'published'
          ? isFr
            ? 'Projet publié avec succès !'
            : 'Project published successfully!'
          : isFr
            ? 'Brouillon enregistré.'
            : 'Draft saved.'
      );
      router.push(`/${locale}/customer/projects`);
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error(
        isFr
          ? 'Impossible d’enregistrer le projet.'
          : 'Unable to save project.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {initialProject
            ? isFr
              ? 'Modifier le projet'
              : 'Edit project'
            : isFr
              ? 'Décrire votre projet (Gratuit)'
              : 'Describe your project (Free)'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="title">
              {isFr ? 'Titre du projet *' : 'Project title *'}
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isFr
                  ? 'Ex : Rénovation complète salle de bain 8 m²'
                  : 'e.g. Complete 8 sqm bathroom renovation'
              }
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="category">
              {isFr ? 'Corps de métier *' : 'Trade category *'}
            </Label>
            <select
              id="category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {isFr ? cat.name_fr : cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="description">
              {isFr ? 'Description détaillée *' : 'Detailed description *'}
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              placeholder={
                isFr
                  ? 'Précisez les surfaces, matériaux souhaités et contraintes d’accès (sans indiquer votre adresse exacte ni téléphone).'
                  : 'Describe dimensions, materials, and access constraints (do not include exact street address or phone).'
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="city">{isFr ? 'Ville *' : 'City *'}</Label>
            <Input
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Lyon"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="postalCode">
              {isFr ? 'Code postal (5 chiffres) *' : 'Postal code (5 digits) *'}
            </Label>
            <Input
              id="postalCode"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="69003"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="department">{isFr ? 'Département *' : 'Department *'}</Label>
            <Input
              id="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Rhône (69)"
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
            <Label htmlFor="budgetMin">
              {isFr ? 'Budget minimum (€)' : 'Minimum budget (€)'}
            </Label>
            <Input
              id="budgetMin"
              type="number"
              min={0}
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="budgetMax">
              {isFr ? 'Budget maximum (€)' : 'Maximum budget (€)'}
            </Label>
            <Input
              id="budgetMax"
              type="number"
              min={0}
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="budgetType">
              {isFr ? 'Type de budget' : 'Budget type'}
            </Label>
            <select
              id="budgetType"
              value={budgetType}
              onChange={(e) =>
                setBudgetType(e.target.value as 'fixed' | 'estimate' | 'hourly')
              }
              className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
            >
              <option value="estimate">{isFr ? 'Estimation' : 'Estimate'}</option>
              <option value="fixed">{isFr ? 'Forfait' : 'Fixed'}</option>
              <option value="hourly">{isFr ? 'Tarif horaire' : 'Hourly'}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="urgency">{isFr ? 'Échéance souhaitée' : 'Urgency'}</Label>
            <select
              id="urgency"
              value={urgency}
              onChange={(e) =>
                setUrgency(
                  e.target.value as
                    | 'urgent'
                    | 'within_1_month'
                    | 'within_3_months'
                    | 'flexible'
                )
              }
              className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
            >
              <option value="urgent">{isFr ? 'Urgent' : 'Urgent'}</option>
              <option value="within_1_month">{isFr ? 'Sous 1 mois' : 'Within 1 month'}</option>
              <option value="within_3_months">{isFr ? 'Sous 3 mois' : 'Within 3 months'}</option>
              <option value="flexible">{isFr ? 'Flexible' : 'Flexible'}</option>
            </select>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="startDate">
              {isFr ? 'Date de début souhaitée' : 'Preferred start date'}
            </Label>
            <Input
              id="startDate"
              type="date"
              value={preferredStartDate}
              onChange={(e) => setPreferredStartDate(e.target.value)}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="photos">
              {isFr
                ? 'Photos optionnelles (stockage privé, JPEG/PNG/WebP)'
                : 'Optional photos (private storage, JPEG/PNG/WebP)'}
            </Label>
            <Input
              id="photos"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() => submitProject('draft')}
          >
            {isFr ? 'Enregistrer en brouillon' : 'Save as draft'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={() => submitProject('published')}
          >
            {isFr ? 'Publier le projet' : 'Publish project'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
