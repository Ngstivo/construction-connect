import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/permissions/roles';
import { createClient } from '@/lib/supabase/server';
import { getTradeCategories } from '@/lib/marketplace/queries';
import { ProjectForm } from '@/components/forms/ProjectForm';

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const ctx = await requireRole(['customer', 'admin'], locale);
  const supabase = await createClient();

  const [{ data: project }, categories] = await Promise.all([
    supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .eq('customer_id', ctx.userId)
      .is('deleted_at', null)
      .maybeSingle(),
    getTradeCategories(),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <div className="max-w-3xl space-y-6">
      <ProjectForm
        userId={ctx.userId}
        categories={categories}
        initialProject={project}
      />
    </div>
  );
}
