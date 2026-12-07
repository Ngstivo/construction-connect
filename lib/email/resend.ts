import 'server-only';
import { Resend } from 'resend';

let resendClient: Resend | null = null;

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Gracefully skip when RESEND_API_KEY is not configured in dev
    return { sent: false, reason: 'RESEND_API_KEY not configured' };
  }

  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }

  const from =
    process.env.EMAIL_FROM || 'Construction Connect <noreply@construction-connect.fr>';

  const { error } = await resendClient.emails.send({
    from,
    to: params.to,
    subject: params.subject,
    html: params.html,
  });

  if (error) {
    return { sent: false, reason: error.message };
  }

  return { sent: true };
}
