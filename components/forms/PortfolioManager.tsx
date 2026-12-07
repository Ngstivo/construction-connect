'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_UPLOAD_SIZE_BYTES,
} from '@/lib/constants/marketplace';
import type { ProfessionalPortfolioItem } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export function PortfolioManager({
  userId,
  professionalId,
  initialItems,
}: {
  userId: string;
  professionalId: string | null;
  initialItems: ProfessionalPortfolioItem[];
}) {
  const locale = useLocale();
  const isFr = locale === 'fr';
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  if (!professionalId) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-charcoal-muted">
          {isFr
            ? 'Veuillez d’abord créer votre profil entreprise.'
            : 'Please create your business profile first.'}
        </CardContent>
      </Card>
    );
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title.trim()) {
      toast.error(isFr ? 'Titre et image requis.' : 'Title and image required.');
      return;
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as typeof ALLOWED_IMAGE_MIME_TYPES[number])) {
      toast.error(isFr ? 'Format JPEG, PNG ou WebP requis.' : 'JPEG, PNG, or WebP required.');
      return;
    }

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      toast.error(isFr ? 'Image trop volumineuse (max 10 Mo).' : 'Max 10 MB.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${userId}/${Date.now()}-${safeName}`;
      const { error: uploadErr } = await supabase.storage
        .from('professional-portfolio')
        .upload(path, file, { contentType: file.type });

      if (uploadErr) throw uploadErr;

      const { error: dbErr } = await supabase
        .from('professional_portfolio')
        .insert({
          professional_id: professionalId,
          title: title.trim(),
          description: description.trim(),
          storage_path: path,
          is_public: true,
        });

      if (dbErr) throw dbErr;

      setTitle('');
      setDescription('');
      setFile(null);
      toast.success(isFr ? 'Réalisation ajoutée.' : 'Portfolio item added.');
      router.refresh();
    } catch {
      toast.error(isFr ? 'Échec de l’envoi.' : 'Upload failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(item: ProfessionalPortfolioItem) {
    const supabase = createClient();
    await supabase.storage.from('professional-portfolio').remove([item.storage_path]);
    await supabase.from('professional_portfolio').delete().eq('id', item.id);
    toast.success(isFr ? 'Supprimé.' : 'Deleted.');
    router.refresh();
  }

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Portfolio de réalisations' : 'Portfolio Gallery'}
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>{isFr ? 'Ajouter une photo' : 'Add portfolio photo'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{isFr ? 'Titre *' : 'Title *'}</Label>
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{isFr ? 'Photo (JPEG/PNG/WebP) *' : 'Photo *'}</Label>
                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>{isFr ? 'Description' : 'Description'}</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <Button type="submit" variant="secondary" disabled={loading}>
              {loading
                ? isFr
                  ? 'Envoi...'
                  : 'Uploading...'
                : isFr
                  ? 'Ajouter au portfolio'
                  : 'Add to portfolio'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {initialItems.map((item) => (
          <Card key={item.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-charcoal-muted">{item.description}</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(item)}
              >
                {isFr ? 'Supprimer' : 'Delete'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
