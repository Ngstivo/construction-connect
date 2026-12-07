import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { getCurrentUserContext } from '@/lib/permissions/roles';

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getCurrentUserContext();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        user={
          ctx
            ? {
                id: ctx.userId,
                role: ctx.profile.role,
                firstName: ctx.profile.first_name,
              }
            : null
        }
      />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
