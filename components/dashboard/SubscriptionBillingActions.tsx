'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { CreditCard, ExternalLink } from 'lucide-react';

export function SubscriptionBillingActions({
  hasStripeCustomer,
  hasActiveSubscription,
}: {
  hasStripeCustomer: boolean;
  hasActiveSubscription: boolean;
}) {
  const locale = useLocale();
  const isFr = locale === 'fr';
  const [loading, setLoading] = useState(false);

  async function startCheckout() {
    setLoading(true);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast.error(data.error || 'Checkout unavailable');
        return;
      }
      window.location.href = data.url;
    } finally {
      setLoading(false);
    }
  }

  async function openPortal() {
    setLoading(true);
    try {
      const res = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast.error(data.error || 'Billing portal unavailable');
        return;
      }
      window.location.href = data.url;
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      {!hasActiveSubscription && (
        <Button
          type="button"
          variant="secondary"
          size="lg"
          disabled={loading}
          onClick={startCheckout}
        >
          <CreditCard className="h-4 w-4" />
          {loading
            ? isFr
              ? 'Redirection...'
              : 'Redirecting...'
            : isFr
              ? 'S’abonner (35 € / mois)'
              : 'Subscribe (€35 / month)'}
        </Button>
      )}

      {hasStripeCustomer && (
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={loading}
          onClick={openPortal}
        >
          <ExternalLink className="h-4 w-4" />
          {isFr
            ? 'Gérer mon abonnement & factures (Stripe)'
            : 'Manage billing & invoices (Stripe Portal)'}
        </Button>
      )}
    </div>
  );
}
