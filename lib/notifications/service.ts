import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendTransactionalEmail } from '@/lib/email/resend';
import {
  buildTransactionalEmail,
  type EmailTemplateKey,
} from '@/lib/email/templates';
import type { SupportedLocale } from '@/types/database';

export async function createNotification(params: {
  userId: string;
  type: string;
  title: string;
  body: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  emailTemplate?: EmailTemplateKey;
  emailVars?: Record<string, string>;
}) {
  try {
    const admin = createAdminClient();

    await admin.from('notifications').insert({
      user_id: params.userId,
      type: params.type,
      title: params.title,
      body: params.body,
      related_entity_type: params.relatedEntityType ?? null,
      related_entity_id: params.relatedEntityId ?? null,
    });

    if (params.emailTemplate) {
      const [{ data: profile }, { data: prefs }] = await Promise.all([
        admin
          .from('profiles')
          .select('email, preferred_language')
          .eq('id', params.userId)
          .single(),
        admin
          .from('user_notification_preferences')
          .select('*')
          .eq('user_id', params.userId)
          .maybeSingle(),
      ]);

      if (profile?.email) {
        const allowEmail =
          params.emailTemplate === 'new_message'
            ? prefs?.email_messages !== false
            : params.emailTemplate === 'new_project_response'
              ? prefs?.email_project_responses !== false
              : true;

        if (allowEmail) {
          const locale = (profile.preferred_language as SupportedLocale) || 'fr';
          const { subject, html } = buildTransactionalEmail(
            params.emailTemplate,
            locale,
            params.emailVars ?? {}
          );
          await sendTransactionalEmail({
            to: profile.email,
            subject,
            html,
          });
        }
      }
    }
  } catch (err) {
    console.error('[notifications] Failed to create notification:', err);
  }
}
