import 'server-only';
import Stripe from 'stripe';
import { PROFESSIONAL_SUBSCRIPTION_PLAN } from '@/lib/constants/marketplace';

let stripeInstance: Stripe | null = null;

export function isStripeConfigured(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_PROFESSIONAL
  );
}

export function getStripeClient(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY is not configured.');
  }

  if (!stripeInstance) {
    stripeInstance = new Stripe(secretKey, {
      apiVersion: '2025-02-24.acacia',
      typescript: true,
    });
  }

  return stripeInstance;
}

export function getProfessionalStripePriceId(): string {
  const priceId = process.env.STRIPE_PRICE_PROFESSIONAL;
  if (!priceId) {
    throw new Error('STRIPE_PRICE_PROFESSIONAL is not configured.');
  }
  return priceId;
}

export function getExpectedMonthlyPriceEur(): number {
  return PROFESSIONAL_SUBSCRIPTION_PLAN.priceEur; // Always 35.00 EUR
}
