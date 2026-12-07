import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile, ProfessionalProfile, UserRole } from '@/types/database';

export interface UserContext {
  userId: string;
  email: string;
  profile: Profile;
  professionalProfile: ProfessionalProfile | null;
}

export async function getCurrentUserContext(): Promise<UserContext | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return null;
    }

    let professionalProfile: ProfessionalProfile | null = null;
    if (profile.role === 'professional') {
      const { data: profData } = await supabase
        .from('professional_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      professionalProfile = profData ?? null;
    }

    return {
      userId: user.id,
      email: user.email ?? profile.email,
      profile,
      professionalProfile,
    };
  } catch {
    return null;
  }
}

export async function requireRole(
  allowedRoles: UserRole[],
  locale: string = 'fr'
): Promise<UserContext> {
  const ctx = await getCurrentUserContext();
  if (!ctx) {
    redirect(`/${locale}/login`);
  }

  if (ctx.profile.account_status !== 'active') {
    redirect(`/${locale}/login?error=account_inactive`);
  }

  if (!allowedRoles.includes(ctx.profile.role)) {
    if (ctx.profile.role === 'admin') {
      redirect(`/${locale}/admin`);
    }
    if (ctx.profile.role === 'professional') {
      redirect(`/${locale}/professional`);
    }
    redirect(`/${locale}/customer`);
  }

  return ctx;
}

export function canPurchaseProfessionalSubscription(role: UserRole): boolean {
  return role === 'professional';
}
