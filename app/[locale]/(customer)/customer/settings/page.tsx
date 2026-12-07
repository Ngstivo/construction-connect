import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { revalidatePath } from 'next/cache';

export default async function CustomerSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['customer', 'admin'], locale);
  const isFr = locale === 'fr';
  const supabase = await createClient();

  const { data: prefs } = await supabase
    .from('user_notification_preferences')
    .select('*')
    .eq('user_id', ctx.userId)
    .maybeSingle();

  async function saveSettings(formData: FormData) {
    'use server';
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;

    await sb
      .from('profiles')
      .update({
        first_name: String(formData.get('firstName') || ''),
        last_name: String(formData.get('lastName') || ''),
        phone: String(formData.get('phone') || '') || null,
        preferred_language:
          formData.get('preferredLanguage') === 'en' ? 'en' : 'fr',
      })
      .eq('id', user.id);

    await sb.from('user_notification_preferences').upsert(
      {
        user_id: user.id,
        email_messages: formData.get('emailMessages') === 'on',
        email_project_responses: formData.get('emailResponses') === 'on',
      },
      { onConflict: 'user_id' }
    );

    revalidatePath(`/${locale}/customer/settings`);
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        {isFr ? 'Paramètres du compte' : 'Account Settings'}
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>{isFr ? 'Informations personnelles' : 'Personal details'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={saveSettings} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="firstName">{isFr ? 'Prénom' : 'First name'}</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  defaultValue={ctx.profile.first_name}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastName">{isFr ? 'Nom' : 'Last name'}</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  defaultValue={ctx.profile.last_name}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">{isFr ? 'Téléphone' : 'Phone'}</Label>
              <Input
                id="phone"
                name="phone"
                defaultValue={ctx.profile.phone ?? ''}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="preferredLanguage">
                {isFr ? 'Langue préférée' : 'Preferred language'}
              </Label>
              <select
                id="preferredLanguage"
                name="preferredLanguage"
                defaultValue={ctx.profile.preferred_language}
                className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>

            <div className="space-y-2 pt-2">
              <label className="flex items-center gap-2 text-sm text-charcoal">
                <input
                  type="checkbox"
                  name="emailMessages"
                  defaultChecked={prefs?.email_messages ?? true}
                />
                {isFr
                  ? 'Recevoir un e-mail lors d’un nouveau message'
                  : 'Email me on new messages'}
              </label>
              <label className="flex items-center gap-2 text-sm text-charcoal">
                <input
                  type="checkbox"
                  name="emailResponses"
                  defaultChecked={prefs?.email_project_responses ?? true}
                />
                {isFr
                  ? 'Recevoir un e-mail lors d’une nouvelle réponse à un projet'
                  : 'Email me on new project responses'}
              </label>
            </div>

            <Button type="submit" variant="secondary">
              {isFr ? 'Enregistrer' : 'Save changes'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
