import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './lib/i18n/routing';
import { updateSupabaseSession } from './lib/supabase/middleware';

const intlMiddleware = createMiddleware(routing);

const PROTECTED_PREFIXES = ['/customer', '/professional', '/admin'];

function stripLocalePrefix(pathname: string): {
  locale: string;
  pathWithoutLocale: string;
} {
  const segments = pathname.split('/').filter(Boolean);
  const maybeLocale = segments[0];
  if (maybeLocale === 'fr' || maybeLocale === 'en') {
    const rest = '/' + segments.slice(1).join('/');
    return { locale: maybeLocale, pathWithoutLocale: rest || '/' };
  }
  return { locale: routing.defaultLocale, pathWithoutLocale: pathname };
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes and static assets
  if (pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  const response = intlMiddleware(request);
  const { user } = await updateSupabaseSession(request, response);

  const { locale, pathWithoutLocale } = stripLocalePrefix(pathname);
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) =>
      pathWithoutLocale === prefix || pathWithoutLocale.startsWith(`${prefix}/`)
  );

  if (isProtected && !user) {
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next|.*\\..*).*)'],
};
