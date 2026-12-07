'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  MAX_UPLOAD_SIZE_BYTES,
} from '@/lib/constants/marketplace';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export function VerificationUploadForm({
  userId,
  professionalId,
}: {
  userId: string;
  professionalId: string;
}) {
  const locale = useLocale();
  const isFr = locale === 'fr';
  const router = useRouter();
  const [docType, setDocType] = useState<
    'siret_extract' | 'decennale_insurance' | 'rc_pro_insurance' | 'qualification' | 'other'
  >('siret_extract');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      toast.error(isFr ? 'Veuillez sélectionner un document.' : 'Select a document.');
      return;
    }

    if (!ALLOWED_DOCUMENT_MIME_TYPES.includes(file.type as typeof ALLOWED_DOCUMENT_MIME_TYPES[number])) {
      toast.error(
        isFr ? 'Formats acceptés : PDF, JPEG, PNG, WebP.' : 'Allowed: PDF, JPEG, PNG, WebP.'
      );
      return;
    }

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      toast.error(isFr ? 'Fichier trop volumineux (max 10 Mo).' : 'Max 10 MB.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${userId}/${Date.now()}-${safeName}`;
      const { error: uploadErr } = await supabase.storage
        .from('verification-documents')
        .upload(path, file, { contentType: file.type });

      if (uploadErr) throw uploadErr;

      const { error: dbErr } = await supabase
        .from('professional_verification_documents')
        .insert({
          professional_id: professionalId,
          document_type: docType,
          storage_path: path,
          review_status: 'pending',
        });

      if (dbErr) throw dbErr;

      await supabase
        .from('professional_profiles')
        .update({ verification_status: 'pending' })
        .eq('id', professionalId)
        .eq('user_id', userId);

      setFile(null);
      toast.success(
        isFr
          ? 'Document envoyé pour vérification administrative.'
          : 'Document submitted for admin review.'
      );
      router.refresh();
    } catch {
      toast.error(isFr ? 'Erreur lors de l’envoi.' : 'Upload failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {isFr
            ? 'Déposer un justificatif (stockage privé)'
            : 'Submit verification evidence (private storage)'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>{isFr ? 'Type de document' : 'Document type'}</Label>
            <select
              value={docType}
              onChange={(e) =>
                setDocType(
                  e.target.value as
                    | 'siret_extract'
                    | 'decennale_insurance'
                    | 'rc_pro_insurance'
                    | 'qualification'
                    | 'other'
                )
              }
              className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
            >
              <option value="siret_extract">
                {isFr ? 'Extrait Kbis / Avis de situation SIRET' : 'SIRET / SIREN extract'}
              </option>
              <option value="decennale_insurance">
                {isFr ? 'Attestation Assurance Décennale' : 'Assurance décennale certificate'}
              </option>
              <option value="rc_pro_insurance">
                {isFr ? 'Attestation RC Pro' : 'Professional liability insurance'}
              </option>
              <option value="qualification">
                {isFr ? 'Qualification (RGE, Qualibat...)' : 'Qualification certificate'}
              </option>
              <option value="other">{isFr ? 'Autre document' : 'Other'}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label>{isFr ? 'Fichier (PDF, JPEG, PNG, WebP)' : 'File'}</Label>
            <Input
              type="file"
              accept="application/pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <Button type="submit" variant="secondary" disabled={loading}>
            {loading
              ? isFr
                ? 'Envoi...'
                : 'Submitting...'
              : isFr
                ? 'Envoyer pour vérification'
                : 'Submit for review'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
