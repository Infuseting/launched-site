import type { Locale, PublicRouteKey } from './types';

export const PUBLIC_ROUTES: Record<PublicRouteKey, Record<Locale, string>> = {
  home: { fr: '/', en: '/en' },
  downloads: { fr: '/downloads', en: '/en/downloads' },
  servers: { fr: '/serveurs', en: '/en/servers' },
  legal: { fr: '/mentions-legales', en: '/en/legal-notice' },
  privacy: { fr: '/confidentialite', en: '/en/privacy' },
  terms: { fr: '/cgu', en: '/en/terms' },
};

const PATH_TO_KEY = new Map<string, PublicRouteKey>();
for (const [key, pair] of Object.entries(PUBLIC_ROUTES) as [
  PublicRouteKey,
  Record<Locale, string>,
][]) {
  PATH_TO_KEY.set(pair.fr, key);
  PATH_TO_KEY.set(pair.en, key);
}

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export function detectLocaleFromPathname(pathname: string): Locale {
  const norm = normalizePathname(pathname);
  return norm === '/en' || norm.startsWith('/en/') ? 'en' : 'fr';
}

export function getRouteKeyFromPathname(pathname: string): PublicRouteKey | null {
  const norm = normalizePathname(pathname);
  const direct = PATH_TO_KEY.get(norm);
  if (direct) return direct;
  if (norm.startsWith('/serveurs/') || norm.startsWith('/en/servers/')) return 'servers';
  return null;
}

export function getAlternatePathname(pathname: string, targetLocale: Locale): string {
  const norm = normalizePathname(pathname);
  if (norm.startsWith('/serveurs/')) {
    const slug = norm.slice('/serveurs/'.length);
    if (slug && !slug.includes('/')) {
      return targetLocale === 'en' ? `/en/servers/${slug}` : `/serveurs/${slug}`;
    }
  }
  if (norm.startsWith('/en/servers/')) {
    const slug = norm.slice('/en/servers/'.length);
    if (slug && !slug.includes('/')) {
      return targetLocale === 'en' ? `/en/servers/${slug}` : `/serveurs/${slug}`;
    }
  }
  const key = getRouteKeyFromPathname(norm);
  if (key) return PUBLIC_ROUTES[key][targetLocale];
  return PUBLIC_ROUTES.home[targetLocale];
}

export function getLocalizedServerPath(slug: string, locale: Locale): string {
  const encoded = encodeURIComponent(slug);
  return locale === 'en' ? `/en/servers/${encoded}` : `/serveurs/${encoded}`;
}
