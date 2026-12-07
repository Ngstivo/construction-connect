import { describe, it, expect } from 'vitest';
import {
  INITIAL_TRADE_CATEGORIES,
  PROFESSIONAL_SUBSCRIPTION_PLAN,
  SUPPORTED_LOCALES,
  DEFAULT_LOCALE,
} from '@/lib/constants/marketplace';

describe('Marketplace business rules & invariants', () => {
  it('enforces a single Professional subscription plan at EUR 35.00/month', () => {
    expect(PROFESSIONAL_SUBSCRIPTION_PLAN.slug).toBe('professional');
    expect(PROFESSIONAL_SUBSCRIPTION_PLAN.priceEur).toBe(35);
    expect(PROFESSIONAL_SUBSCRIPTION_PLAN.currency).toBe('EUR');
    expect(PROFESSIONAL_SUBSCRIPTION_PLAN.billingInterval).toBe('month');
  });

  it('includes all 15 initial French/English trade categories', () => {
    expect(INITIAL_TRADE_CATEGORIES).toHaveLength(15);
    const slugs = new Set(INITIAL_TRADE_CATEGORIES.map((c) => c.slug));
    expect(slugs.size).toBe(15);
    expect(slugs.has('plumbing')).toBe(true);
    expect(slugs.has('electrical')).toBe(true);
    expect(slugs.has('general-construction')).toBe(true);
  });

  it('defaults to French with English supported', () => {
    expect(DEFAULT_LOCALE).toBe('fr');
    expect(SUPPORTED_LOCALES).toEqual(['fr', 'en']);
  });
});
