import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n/routing';
import { HardHat } from 'lucide-react';

export async function SiteFooter() {
  const t = await getTranslations('footer');
  const nav = await getTranslations('nav');

  return (
    <footer className="border-t border-border bg-navy text-white">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 font-display text-lg font-bold">
              <HardHat className="h-5 w-5 text-terracotta" />
              <span>Construction Connect</span>
            </div>
            <p className="text-sm leading-relaxed text-navy-100">
              {t('description')}
            </p>
          </div>

          <div>
            <h4 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-white">
              {t('marketplace')}
            </h4>
            <ul className="space-y-2 text-sm text-navy-100">
              <li>
                <Link href="/professionals" className="hover:text-white">
                  {nav('professionals')}
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-white">
                  {nav('projects')}
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-white">
                  {nav('categories')}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white">
                  {nav('pricing')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-white">
              {t('resources')}
            </h4>
            <ul className="space-y-2 text-sm text-navy-100">
              <li>
                <Link href="/how-it-works" className="hover:text-white">
                  {nav('howItWorks')}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white">
                  {nav('faq')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  {nav('contact')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-white">
              {t('legal')}
            </h4>
            <ul className="space-y-2 text-sm text-navy-100">
              <li>
                <Link href="/legal/terms" className="hover:text-white">
                  {t('terms')}
                </Link>
              </li>
              <li>
                <Link href="/legal/privacy" className="hover:text-white">
                  {t('privacy')}
                </Link>
              </li>
              <li>
                <Link href="/legal/cookies" className="hover:text-white">
                  {t('cookies')}
                </Link>
              </li>
              <li>
                <Link href="/legal/subscriptions" className="hover:text-white">
                  {t('subscriptionsTerms')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-navy-700 pt-6 text-xs text-navy-200">
          © {new Date().getFullYear()} {t('copyright')}
        </div>
      </div>
    </footer>
  );
}
