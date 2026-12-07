import { NextResponse } from 'next/server';
import { getStripeClient } from '@/lib/stripe/config';
import { processStripeWebhookEvent } from '@/lib/stripe/webhook-handlers';

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json(
      { error: 'Missing Stripe webhook signature or secret.' },
      { status: 400 }
    );
  }

  const rawBody = await request.text();

  try {
    const stripe = getStripeClient();
    const event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    const result = await processStripeWebhookEvent(event);

    return NextResponse.json({ received: true, ...result });
  } catch (err) {
    console.error('[stripe/webhook] Verification or processing error:', err);
    return NextResponse.json(
      { error: 'Webhook signature verification or processing failed.' },
      { status: 400 }
    );
  }
}
