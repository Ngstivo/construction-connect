'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/lib/i18n/routing';
import { useRouter } from 'next/navigation';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { loginSchema } from '@/lib/validation/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HardHat } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(
        locale === 'fr'
          ? 'Veuillez saisir un e-mail valide et un mot de passe (8 caractères min.).'
          : 'Please enter a valid email and password (min 8 characters).'
      );
      return;
    }

    if (!isSupabaseConfigured()) {
      toast.error(
        locale === 'fr'
          ? 'Supabase n’est pas encore configuré dans .env.local.'
          : 'Supabase environment variables are not configured yet.'
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error || !data.user) {
        toast.error(error?.message || 'Invalid credentials');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();

      const target =
        profile?.role === 'admin'
          ? `/${locale}/admin`
          : profile?.role === 'professional'
            ? `/${locale}/professional`
            : `/${locale}/customer`;

      router.push(target);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md shadow-elevated">
        <CardHeader className="space-y-2 text-center">
          <Link
            href="/"
            className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white"
          >
            <HardHat className="h-6 w-6 text-terracotta" />
          </Link>
          <CardTitle className="text-2xl">{t('loginTitle')}</CardTitle>
          <CardDescription>{t('loginSubtitle')}</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">{t('email')}</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@exemple.fr"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{t('password')}</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-terracotta hover:underline"
                >
                  {t('forgotPassword')}
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button type="submit" variant="secondary" className="w-full" disabled={loading}>
              {loading
                ? locale === 'fr'
                  ? 'Connexion...'
                  : 'Signing in...'
                : locale === 'fr'
                  ? 'Se connecter'
                  : 'Sign in'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-charcoal-muted">
            {t('noAccount')}{' '}
            <Link href="/register" className="font-semibold text-navy hover:underline">
              {locale === 'fr' ? 'Créer un compte' : 'Register'}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
