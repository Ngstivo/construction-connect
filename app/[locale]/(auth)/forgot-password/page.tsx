'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/lib/i18n/routing';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { forgotPasswordSchema } from '@/lib/validation/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      toast.error(locale === 'fr' ? 'Adresse e-mail invalide.' : 'Invalid email address.');
      return;
    }

    if (!isSupabaseConfigured()) {
      toast.error('Supabase is not configured.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const { error } = await supabase.auth.resetPasswordForEmail(
        parsed.data.email,
        {
          redirectTo: `${origin}/${locale}/auth/callback?next=/${locale}/reset-password`,
        }
      );

      if (error) {
        toast.error(error.message);
        return;
      }
      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md shadow-elevated">
        <CardHeader>
          <CardTitle>{t('resetPasswordTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="space-y-4 text-sm text-charcoal-muted">
              <p>
                {locale === 'fr'
                  ? 'Si un compte existe avec cette adresse, un lien de réinitialisation a été envoyé.'
                  : 'If an account exists for this email, a reset link has been sent.'}
              </p>
              <Button asChild variant="outline" className="w-full">
                <Link href="/login">
                  {locale === 'fr' ? 'Retour à la connexion' : 'Back to sign in'}
                </Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">{t('email')}</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button type="submit" variant="secondary" className="w-full" disabled={loading}>
                {t('sendResetLink')}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
