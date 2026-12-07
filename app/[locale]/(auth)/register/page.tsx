'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/lib/i18n/routing';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { registerSchema } from '@/lib/validation/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HardHat, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

function RegisterFormContent() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const searchParams = useSearchParams();
  const initialRole =
    searchParams.get('role') === 'professional' ? 'professional' : 'customer';

  const [role, setRole] = useState<'customer' | 'professional'>(initialRole);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = registerSchema.safeParse({
      role,
      firstName,
      lastName,
      email,
      password,
      preferredLanguage: locale === 'en' ? 'en' : 'fr',
    });

    if (!parsed.success) {
      toast.error(
        locale === 'fr'
          ? 'Veuillez vérifier tous les champs (mot de passe de 8 caractères min.).'
          : 'Please check all fields (password must be at least 8 characters).'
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
      const appUrl =
        typeof window !== 'undefined' ? window.location.origin : '';
      const { error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: `${appUrl}/${locale}/auth/callback`,
          data: {
            role: parsed.data.role,
            first_name: parsed.data.firstName,
            last_name: parsed.data.lastName,
            preferred_language: parsed.data.preferredLanguage,
          },
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <Card className="w-full max-w-md shadow-elevated">
        <CardContent className="p-8 text-center space-y-4">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="font-display text-xl font-bold text-navy">
            {locale === 'fr' ? 'Vérifiez votre e-mail' : 'Check your email'}
          </h2>
          <p className="text-sm text-charcoal-muted">{t('checkEmailConfirm')}</p>
          <Button asChild variant="outline" className="w-full">
            <Link href="/login">
              {locale === 'fr' ? 'Retour à la connexion' : 'Back to sign in'}
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg shadow-elevated">
      <CardHeader className="space-y-2 text-center">
        <Link
          href="/"
          className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white"
        >
          <HardHat className="h-6 w-6 text-terracotta" />
        </Link>
        <CardTitle className="text-2xl">{t('registerTitle')}</CardTitle>
        <CardDescription>{t('registerSubtitle')}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Account Type Selection */}
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                role === 'customer'
                  ? 'border-navy bg-navy-50 ring-2 ring-navy/20'
                  : 'border-border bg-white hover:bg-cream'
              }`}
            >
              <p className="text-sm font-bold text-navy">{t('roleCustomer')}</p>
              <p className="mt-1 text-xs text-charcoal-muted">
                {locale === 'fr'
                  ? 'Publier des projets et contacter des pros sans frais.'
                  : 'Post projects and contact pros completely free.'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRole('professional')}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                role === 'professional'
                  ? 'border-terracotta bg-terracotta-50 ring-2 ring-terracotta/20'
                  : 'border-border bg-white hover:bg-cream'
              }`}
            >
              <p className="text-sm font-bold text-navy">{t('roleProfessional')}</p>
              <p className="mt-1 text-xs text-charcoal-muted">
                {locale === 'fr'
                  ? 'Fiche entreprise et accès chantiers (35 €/mois).'
                  : 'Business profile and project access (€35/mo).'}
              </p>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="firstName">{t('firstName')}</Label>
              <Input
                id="firstName"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lastName">{t('lastName')}</Label>
              <Input
                id="lastName"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>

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
            <Label htmlFor="password">{t('password')}</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button type="submit" variant="secondary" className="w-full" disabled={loading}>
            {loading
              ? locale === 'fr'
                ? 'Création du compte...'
                : 'Creating account...'
              : locale === 'fr'
                ? 'Créer mon compte'
                : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal-muted">
          {t('alreadyAccount')}{' '}
          <Link href="/login" className="font-semibold text-navy hover:underline">
            {locale === 'fr' ? 'Se connecter' : 'Sign in'}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Suspense fallback={null}>
        <RegisterFormContent />
      </Suspense>
    </div>
  );
}
