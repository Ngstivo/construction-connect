import type { Subscription, SubscriptionStatus } from '@/types/database';
import { PROFESSIONAL_SUBSCRIPTION_PLAN } from '@/lib/constants/marketplace';

export const SUBSCRIPTION_GRACE_PERIOD_DAYS = 3;

export interface ProfessionalEntitlements {
  hasActiveSubscription: boolean;
  canRespondToProjects: boolean;
  canAppearInEnhancedDirectory: boolean;
  canPublishUnlimitedListings: boolean;
  isInGracePeriod: boolean;
  isCanceledButStillActive: boolean;
  status: SubscriptionStatus | 'none';
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  planPriceEur: number;
}

export function isSubscriptionWithinActiveWindow(
  subscription: Pick<Subscription, 'status' | 'current_period_end'> | null,
  now: Date = new Date()
): boolean {
  if (!subscription) return false;

  const activeStatuses: SubscriptionStatus[] = ['active', 'trialing', 'past_due'];
  if (!activeStatuses.includes(subscription.status)) {
    return false;
  }

  if (!subscription.current_period_end) {
    return subscription.status === 'active' || subscription.status === 'trialing';
  }

  const periodEnd = new Date(subscription.current_period_end);
  if (subscription.status === 'past_due') {
    const graceCutoff = new Date(
      periodEnd.getTime() + SUBSCRIPTION_GRACE_PERIOD_DAYS * 24 * 60 * 60 * 1000
    );
    return now <= graceCutoff;
  }

  return now <= periodEnd;
}

export function getProfessionalEntitlements(
  subscription: Subscription | null,
  now: Date = new Date()
): ProfessionalEntitlements {
  const hasActive = isSubscriptionWithinActiveWindow(subscription, now);
  const isInGracePeriod = Boolean(
    subscription && subscription.status === 'past_due' && hasActive
  );
  const isCanceledButStillActive = Boolean(
    subscription && subscription.cancel_at_period_end && hasActive
  );

  return {
    hasActiveSubscription: hasActive,
    canRespondToProjects: hasActive,
    canAppearInEnhancedDirectory: hasActive,
    canPublishUnlimitedListings: hasActive,
    isInGracePeriod,
    isCanceledButStillActive,
    status: subscription?.status ?? 'none',
    currentPeriodEnd: subscription?.current_period_end ?? null,
    cancelAtPeriodEnd: subscription?.cancel_at_period_end ?? false,
    planPriceEur: PROFESSIONAL_SUBSCRIPTION_PLAN.priceEur,
  };
}
