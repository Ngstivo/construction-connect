import 'server-only';
import type Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { createNotification } from '@/lib/notifications/service';
import type { SubscriptionStatus } from '@/types/database';

function mapStripeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
  switch (status) {
    case 'trialing':
    case 'active':
    case 'past_due':
    case 'canceled':
    case 'unpaid':
    case 'incomplete':
    case 'incomplete_expired':
      return status;
    default:
      return 'incomplete';
  }
}

async function getProfessionalPlanId(): Promise<string> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from('subscription_plans')
    .select('id')
    .eq('slug', 'professional')
    .single();

  if (error || !data) {
    throw new Error('Single Professional subscription plan not found in database.');
  }
  return data.id;
}

async function upsertSubscriptionFromStripe(sub: Stripe.Subscription) {
  const admin = createAdminClient();
  const professionalId = sub.metadata?.professional_id;
  const stripeCustomerId =
    typeof sub.customer === 'string' ? sub.customer : sub.customer?.id;

  let resolvedProfId = professionalId;
  if (!resolvedProfId && stripeCustomerId) {
    const { data: existing } = await admin
      .from('subscriptions')
      .select('professional_id')
      .eq('stripe_customer_id', stripeCustomerId)
      .maybeSingle();
    resolvedProfId = existing?.professional_id;
  }

  if (!resolvedProfId) {
    throw new Error(
      `Unable to resolve professional_id for Stripe subscription ${sub.id}`
    );
  }

  const planId = await getProfessionalPlanId();
  const mappedStatus = mapStripeStatus(sub.status);

  const periodStart = sub.current_period_start
    ? new Date(sub.current_period_start * 1000).toISOString()
    : null;
  const periodEnd = sub.current_period_end
    ? new Date(sub.current_period_end * 1000).toISOString()
    : null;

  const { error } = await admin.from('subscriptions').upsert(
    {
      professional_id: resolvedProfId,
      stripe_customer_id: stripeCustomerId ?? null,
      stripe_subscription_id: sub.id,
      plan_id: planId,
      status: mappedStatus,
      current_period_start: periodStart,
      current_period_end: periodEnd,
      cancel_at_period_end: Boolean(sub.cancel_at_period_end),
    },
    { onConflict: 'professional_id' }
  );

  if (error) {
    throw error;
  }

  return { resolvedProfId, mappedStatus };
}

export async function processStripeWebhookEvent(event: Stripe.Event): Promise<{
  duplicate: boolean;
  status: 'processed' | 'ignored';
}> {
  const admin = createAdminClient();

  // Idempotency check: check if stripe_event_id already exists
  const { data: existingEvent } = await admin
    .from('stripe_webhook_events')
    .select('id')
    .eq('stripe_event_id', event.id)
    .maybeSingle();

  if (existingEvent) {
    return { duplicate: true, status: 'ignored' };
  }

  let processingStatus: 'processed' | 'ignored' | 'failed' = 'processed';

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode === 'subscription' && session.subscription) {
          const profId = session.metadata?.professional_id;
          const userId = session.metadata?.user_id;
          const stripeCustomerId =
            typeof session.customer === 'string'
              ? session.customer
              : session.customer?.id ?? null;
          const stripeSubId =
            typeof session.subscription === 'string'
              ? session.subscription
              : session.subscription.id;

          if (profId) {
            const planId = await getProfessionalPlanId();
            await admin.from('subscriptions').upsert(
              {
                professional_id: profId,
                stripe_customer_id: stripeCustomerId,
                stripe_subscription_id: stripeSubId,
                plan_id: planId,
                status: 'active',
              },
              { onConflict: 'professional_id' }
            );
          }

          if (userId) {
            await createNotification({
              userId,
              type: 'subscription_activated',
              title: 'Abonnement Professionnel activé',
              body: 'Votre abonnement mensuel à 35 €/mois est actif. Vous pouvez désormais répondre aux projets.',
              relatedEntityType: 'subscription',
            });
          }
        }
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription;
        const { resolvedProfId, mappedStatus } =
          await upsertSubscriptionFromStripe(sub);

        if (sub.cancel_at_period_end && mappedStatus === 'active') {
          const { data: prof } = await admin
            .from('professional_profiles')
            .select('user_id')
            .eq('id', resolvedProfId)
            .single();
          if (prof?.user_id) {
            await createNotification({
              userId: prof.user_id,
              type: 'subscription_canceled',
              title: 'Renouvellement annulé',
              body: 'Votre abonnement ne sera pas renouvelé. Votre accès reste actif jusqu’à la fin de la période en cours.',
              relatedEntityType: 'subscription',
            });
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        await upsertSubscriptionFromStripe(sub);
        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        const stripeCustomerId =
          typeof invoice.customer === 'string'
            ? invoice.customer
            : invoice.customer?.id;
        if (stripeCustomerId) {
          const { data: subRow } = await admin
            .from('subscriptions')
            .select('professional_id')
            .eq('stripe_customer_id', stripeCustomerId)
            .maybeSingle();

          if (subRow) {
            await admin
              .from('subscriptions')
              .update({ status: 'active' })
              .eq('professional_id', subRow.professional_id);
          }
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const stripeCustomerId =
          typeof invoice.customer === 'string'
            ? invoice.customer
            : invoice.customer?.id;
        if (stripeCustomerId) {
          const { data: subRow } = await admin
            .from('subscriptions')
            .select('professional_id')
            .eq('stripe_customer_id', stripeCustomerId)
            .maybeSingle();

          if (subRow) {
            await admin
              .from('subscriptions')
              .update({ status: 'past_due' })
              .eq('professional_id', subRow.professional_id);

            const { data: prof } = await admin
              .from('professional_profiles')
              .select('user_id')
              .eq('id', subRow.professional_id)
              .single();

            if (prof?.user_id) {
              await createNotification({
                userId: prof.user_id,
                type: 'payment_failed',
                title: 'Échec de paiement de votre abonnement',
                body: 'Le prélèvement de 35 € a échoué. Veuillez mettre à jour votre moyen de paiement dans le portail de facturation.',
                relatedEntityType: 'subscription',
              });
            }
          }
        }
        break;
      }

      default:
        processingStatus = 'ignored';
    }

    await admin.from('stripe_webhook_events').insert({
      stripe_event_id: event.id,
      event_type: event.type,
      processing_status: processingStatus,
    });

    return {
      duplicate: false,
      status: processingStatus === 'ignored' ? 'ignored' : 'processed',
    };
  } catch (err) {
    await admin.from('stripe_webhook_events').insert({
      stripe_event_id: event.id,
      event_type: event.type,
      processing_status: 'failed',
    });
    throw err;
  }
}
