import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

const requestSchema = z.object({
  bucket: z.enum(['project-attachments', 'verification-documents']),
  path: z.string().min(3).max(500),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const { bucket, path } = parsed.data;
    if (path.includes('..')) {
      return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    const isAdmin = profile?.role === 'admin';
    let authorized = isAdmin;

    if (!authorized && bucket === 'verification-documents') {
      const { data: doc } = await supabase
        .from('professional_verification_documents')
        .select('id')
        .eq('storage_path', path)
        .maybeSingle();
      authorized = Boolean(doc);
    }

    if (!authorized && bucket === 'project-attachments') {
      const { data: attachment } = await supabase
        .from('project_attachments')
        .select('id')
        .eq('storage_path', path)
        .maybeSingle();
      authorized = Boolean(attachment);
    }

    if (!authorized) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const admin = createAdminClient();
    const { data: signed, error } = await admin.storage
      .from(bucket)
      .createSignedUrl(path, 300);

    if (error || !signed) {
      return NextResponse.json(
        { error: 'Unable to generate signed URL' },
        { status: 500 }
      );
    }

    return NextResponse.json({ signedUrl: signed.signedUrl });
  } catch (err) {
    console.error('[storage/signed-url]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
