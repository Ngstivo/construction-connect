import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  getProfessionalStripePriceId,
  getStripeClient,
  isStripeConfigured,
} from '@/lib/stripe/config';
import { canPurchaseProfessionalSubscription } from '@/lib/permissions/roles';
import type { UserRole } from '@/types/database';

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
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, role, email, account_status')
      .eq('id', user.id)
      .single();

    if (!profile || profile.account_status !== 'active') {
      return NextResponse.json({ error: 'Account unavailable' }, { status: 403 });
    }

    // Critical business rule: Customers are 100% free and cannot purchase professional subscriptions.
    if (!canPurchaseProfessionalSubscription(profile.role as UserRole)) {
      return NextResponse.json(
        { error: 'Only professional accounts can purchase a subscription.' },
        { status: 403 }
      );
    }

    const { data: profProfile } = await supabase
      .from('professional_profiles')
      .select('id, business_name')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!profProfile) {
      return NextResponse.json(
        { error: 'Please complete your business profile before subscribing.' },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const locale = body?.locale === 'en' ? 'en' : 'fr';

    const { data: existingSub } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id, status')
      .eq('professional_id', profProfile.id)
      .maybeSingle();

    if (existingSub?.status === 'active') {
      return NextResponse.json(
        { error: 'You already have an active Professional subscription.' },
        { status: 409 }
      );
    }

    const stripe = getStripeClient();
    const priceId = getProfessionalStripePriceId();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      customer: existingSub?.stripe_customer_id || undefined,
      customer_email: existingSub?.stripe_customer_id ? undefined : profile.email,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      subscription_data: {
        metadata: {
          professional_id: profProfile.id,
          user_id: user.id,
        },
      },
      metadata: {
        professional_id: profProfile.id,
        user_id: user.id,
      },
      success_url: `${appUrl}/${locale}/professional/subscription?checkout=success`,
      cancel_url: `${appUrl}/${locale}/professional/subscription?checkout=canceled`,
      allow_promotion_codes: false,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('[stripe/checkout]', err);
    return NextResponse.json(
      { error: 'Unable to create checkout session.' },
      { status: 500 }
    );
  }
}
