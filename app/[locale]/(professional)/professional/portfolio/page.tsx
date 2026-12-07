import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { PortfolioManager } from '@/components/forms/PortfolioManager';

export default async function ProfessionalPortfolioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['professional', 'admin'], locale);
  const supabase = await createClient();

  const items = ctx.professionalProfile
    ? (
        await supabase
          .from('professional_portfolio')
          .select('*')
          .eq('professional_id', ctx.professionalProfile.id)
          .order('created_at', { ascending: false })
      ).data ?? []
    : [];

  return (
    <PortfolioManager
      userId={ctx.userId}
      professionalId={ctx.professionalProfile?.id ?? null}
      initialItems={items}
    />
  );
}
