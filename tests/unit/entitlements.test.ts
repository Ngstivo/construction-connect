import { describe, it, expect } from 'vitest';
import {
  getProfessionalEntitlements,
  isSubscriptionWithinActiveWindow,
} from '@/lib/permissions/entitlements';
import type { Subscription } from '@/types/database';

function makeSubscription(overrides: Partial<Subscription> = {}): Subscription {
  return {
    id: 'sub-1',
    professional_id: 'prof-1',
    stripe_customer_id: 'cus_123',
    stripe_subscription_id: 'sub_123',
    plan_id: 'plan-1',
    status: 'active',
    current_period_start: '2026-12-01T00:00:00Z',
    current_period_end: '2027-01-01T00:00:00Z',
    cancel_at_period_end: false,
    created_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z',
    ...overrides,
  };
}

describe('Professional subscription entitlements (EUR 35/month)', () => {
  it('grants full access for active subscription within period', () => {
    const now = new Date('2026-12-15T12:00:00Z');
    const ent = getProfessionalEntitlements(makeSubscription(), now);
    expect(ent.hasActiveSubscription).toBe(true);
    expect(ent.canRespondToProjects).toBe(true);
    expect(ent.planPriceEur).toBe(35);
  });

  it('preserves access until period end when canceled at period end', () => {
    const now = new Date('2026-12-20T12:00:00Z');
    const ent = getProfessionalEntitlements(
      makeSubscription({ cancel_at_period_end: true }),
      now
    );
    expect(ent.hasActiveSubscription).toBe(true);
    expect(ent.isCanceledButStillActive).toBe(true);
  });

  it('allows 3-day grace period for past_due subscriptions', () => {
    const sub = makeSubscription({
      status: 'past_due',
      current_period_end: '2026-12-10T00:00:00Z',
    });
    expect(
      isSubscriptionWithinActiveWindow(sub, new Date('2026-12-12T00:00:00Z'))
    ).toBe(true);
    expect(
      isSubscriptionWithinActiveWindow(sub, new Date('2026-12-14T00:00:00Z'))
    ).toBe(false);
  });

  it('restricts paid features when subscription is expired/canceled past end date', () => {
    const sub = makeSubscription({
      status: 'canceled',
      current_period_end: '2026-12-01T00:00:00Z',
    });
    const ent = getProfessionalEntitlements(sub, new Date('2026-12-15T00:00:00Z'));
    expect(ent.hasActiveSubscription).toBe(false);
    expect(ent.canRespondToProjects).toBe(false);
  });

  it('denies paid features when no subscription exists', () => {
    const ent = getProfessionalEntitlements(null);
    expect(ent.hasActiveSubscription).toBe(false);
    expect(ent.status).toBe('none');
  });
});
