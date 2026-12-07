import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getStripeClient, isStripeConfigured } from '@/lib/stripe/config';

export async function POST(request: Request) {
  try {
    if (!isStripeConfigured()) {
      return NextResponse.json(
        { error: 'Stripe is not configured in this environment.' },
        { status: 503 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profProfile } = await supabase
      .from('professional_profiles')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!profProfile) {
      return NextResponse.json({ error: 'Professional profile not found' }, { status: 404 });
    }

    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('professional_id', profProfile.id)
      .maybeSingle();

    if (!subscription?.stripe_customer_id) {
      return NextResponse.json(
        { error: 'No Stripe billing customer record found.' },
        { status: 404 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const locale = body?.locale === 'en' ? 'en' : 'fr';
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const stripe = getStripeClient();
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: subscription.stripe_customer_id,
      return_url: `${appUrl}/${locale}/professional/subscription`,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (err) {
    console.error('[stripe/portal]', err);
    return NextResponse.json(
      { error: 'Unable to open billing portal.' },
      { status: 500 }
    );
  }
}
