import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { reportSchema } from '@/lib/validation/messaging';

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
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { error } = await supabase.from('reports').insert({
      reporter_id: user.id,
      reported_user_id: parsed.data.reportedUserId ?? null,
      reported_project_id: parsed.data.reportedProjectId ?? null,
      reported_listing_id: parsed.data.reportedListingId ?? null,
      reason: parsed.data.reason,
      description: parsed.data.description,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ submitted: true }, { status: 201 });
  } catch (err) {
    console.error('[api/reports]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
