import { requireRole } from '@/lib/permissions/roles';
import { getTradeCategories } from '@/lib/marketplace/queries';
import { ProjectForm } from '@/components/forms/ProjectForm';

export default async function NewProjectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await requireRole(['customer', 'admin'], locale);
  const categories = await getTradeCategories();

  return (
    <div className="max-w-3xl space-y-6">
      <ProjectForm userId={ctx.userId} categories={categories} />
    </div>
  );
}
