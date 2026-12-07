import type { SupportedLocale } from '@/types/database';

export type EmailTemplateKey =
  | 'new_project_response'
  | 'new_message'
  | 'subscription_activated'
  | 'payment_failed'
  | 'subscription_canceled'
  | 'verification_updated';

export function buildTransactionalEmail(
  template: EmailTemplateKey,
  locale: SupportedLocale,
  vars: Record<string, string>
): { subject: string; html: string } {
  const isFr = locale === 'fr';
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const wrap = (title: string, body: string, ctaLabel: string, ctaPath: string) => `
    <div style="font-family:Inter,Arial,sans-serif;background:#FAF8F5;padding:32px 16px;color:#1E242B;">
      <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:10px;border:1px solid #E8E2D8;padding:32px;">
        <div style="font-size:18px;font-weight:700;color:#0F2544;margin-bottom:16px;">Construction Connect</div>
        <h1 style="font-size:20px;color:#0F2544;margin:0 0 12px;">${title}</h1>
        <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 24px;">${body}</p>
        <a href="${appUrl}/${locale}${ctaPath}" style="display:inline-block;background:#D96B27;color:#FFFFFF;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px;">
          ${ctaLabel}
        </a>
        <p style="font-size:12px;color:#64748B;margin-top:28px;border-top:1px solid #E8E2D8;padding-top:16px;">
          Construction Connect — ${isFr ? 'Plateforme de mise en relation BTP en France' : 'French Construction Services Marketplace'}
        </p>
      </div>
    </div>
  `;

  switch (template) {
    case 'new_project_response':
      return {
        subject: isFr
          ? `Nouvelle proposition pour votre projet : ${vars.projectTitle || ''}`
          : `New proposal for your project: ${vars.projectTitle || ''}`,
        html: wrap(
          isFr ? 'Vous avez reçu une nouvelle réponse' : 'You received a new proposal',
          isFr
            ? `Un professionnel a répondu à votre projet « ${vars.projectTitle || ''} ». Consultez son devis et échangez directement depuis votre espace.`
            : `A professional responded to your project "${vars.projectTitle || ''}". Review their quote and message them directly in your dashboard.`,
          isFr ? 'Voir la proposition' : 'View proposal',
          '/customer/responses'
        ),
      };
    case 'new_message':
      return {
        subject: isFr
          ? 'Nouveau message sur Construction Connect'
          : 'New message on Construction Connect',
        html: wrap(
          isFr ? 'Vous avez un nouveau message' : 'You have a new message',
          isFr
            ? 'Un participant vous a envoyé un nouveau message sur Construction Connect. Connectez-vous pour le lire en toute sécurité.'
            : 'A participant sent you a new message on Construction Connect. Sign in to read it securely.',
          isFr ? 'Ouvrir la messagerie' : 'Open messages',
          vars.dashboardPath || '/customer/messages'
        ),
      };
    case 'subscription_activated':
      return {
        subject: isFr
          ? 'Abonnement Professionnel activé (35 €/mois)'
          : 'Professional Subscription Activated (EUR 35/month)',
        html: wrap(
          isFr ? 'Bienvenue parmi nos professionnels actifs' : 'Your Professional subscription is active',
          isFr
            ? 'Votre abonnement mensuel unique à 35 €/mois est désormais actif. Vous bénéficiez de l’accès complet aux projets clients et à la visibilité annuaire.'
            : 'Your single EUR 35/month subscription is now active. You have full access to customer project opportunities and enhanced directory visibility.',
          isFr ? 'Accéder à mon tableau de bord' : 'Go to my dashboard',
          '/professional'
        ),
      };
    case 'payment_failed':
      return {
        subject: isFr
          ? 'Action requise : échec de paiement (35 €/mois)'
          : 'Action required: subscription payment failed',
        html: wrap(
          isFr ? 'Échec du prélèvement mensuel' : 'Monthly payment failed',
          isFr
            ? 'Le renouvellement de votre abonnement à 35 €/mois n’a pas pu être débité. Mettez à jour votre carte bancaire via le portail de facturation.'
            : 'We could not process your EUR 35/month subscription renewal. Please update your payment method in the billing portal.',
          isFr ? 'Gérer ma facturation' : 'Manage billing',
          '/professional/subscription'
        ),
      };
    case 'subscription_canceled':
      return {
        subject: isFr
          ? 'Confirmation d’annulation de renouvellement'
          : 'Subscription renewal cancellation confirmed',
        html: wrap(
          isFr ? 'Renouvellement annulé' : 'Renewal canceled',
          isFr
            ? 'Votre abonnement Professionnel ne sera pas renouvelé. Vos accès restent actifs jusqu’à la fin de la période payée, et vos données de profil sont conservées.'
            : 'Your Professional subscription will not renew. Your access remains active until the end of your paid period, and your profile data is preserved.',
          isFr ? 'Voir mon abonnement' : 'View subscription',
          '/professional/subscription'
        ),
      };
    case 'verification_updated':
      return {
        subject: isFr
          ? 'Mise à jour de votre vérification professionnelle'
          : 'Professional verification status updated',
        html: wrap(
          isFr ? 'Statut de vérification mis à jour' : 'Verification status updated',
          isFr
            ? `Le statut de votre dossier de vérification est désormais : ${vars.status || ''}.`
            : `Your verification dossier status is now: ${vars.status || ''}.`,
          isFr ? 'Consulter mon dossier' : 'View verification',
          '/professional/verification'
        ),
      };
  }
}
