import type { Metadata } from 'next';
import { PUBLIC_ROUTES, getLocalizedServerPath } from './i18n/routes';
import type { Locale, PublicRouteKey } from './i18n/types';
import { getDictionary } from './i18n';
import { SITE_ORIGIN } from './site';

export const NOINDEX_ROBOTS: NonNullable<Metadata['robots']> = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};

export function buildAlternates(
  frPath: string,
  enPath: string,
  activeLocale: Locale,
): NonNullable<Metadata['alternates']> {
  return {
    canonical: activeLocale === 'en' ? enPath : frPath,
    languages: {
      fr: frPath,
      en: enPath,
      'x-default': frPath,
    },
  };
}

export function buildSocialMetadata(params: {
  locale: Locale;
  title: string;
  description: string;
  path: string;
}): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: {
      type: 'website',
      siteName: 'Launched',
      locale: params.locale === 'en' ? 'en_US' : 'fr_FR',
      alternateLocale: params.locale === 'en' ? ['fr_FR'] : ['en_US'],
      url: params.path,
      title: params.title,
      description: params.description,
    },
    twitter: {
      card: 'summary_large_image',
      title: params.title,
      description: params.description,
    },
  };
}

export function buildPublicMetadata(routeKey: PublicRouteKey, locale: Locale): Metadata {
  const dict = getDictionary(locale);
  const frPath = PUBLIC_ROUTES[routeKey].fr;
  const enPath = PUBLIC_ROUTES[routeKey].en;
  const currentPath = PUBLIC_ROUTES[routeKey][locale];

  const metaByKey: Record<PublicRouteKey, { title: string; description: string }> = {
    home: { title: dict.seo.homeTitle, description: dict.seo.homeDescription },
    downloads: { title: dict.seo.downloadsTitle, description: dict.seo.downloadsDescription },
    servers: { title: dict.seo.serversTitle, description: dict.seo.serversDescription },
    legal: { title: dict.seo.legalTitle, description: dict.seo.legalDescription },
    privacy: { title: dict.seo.privacyTitle, description: dict.seo.privacyDescription },
    terms: { title: dict.seo.termsTitle, description: dict.seo.termsDescription },
  };

  const { title, description } = metaByKey[routeKey];

  return {
    metadataBase: SITE_ORIGIN,
    title: routeKey === 'home' ? { absolute: title } : title,
    description,
    alternates: buildAlternates(frPath, enPath, locale),
    ...buildSocialMetadata({ locale, title, description, path: currentPath }),
  };
}

export function buildServerDetailMetadata(params: {
  slug: string;
  name: string;
  minecraft: string;
  loaderLabel: string;
  welcome: string;
  locale: Locale;
}): Metadata {
  const frPath = getLocalizedServerPath(params.slug, 'fr');
  const enPath = getLocalizedServerPath(params.slug, 'en');
  const currentPath = params.locale === 'en' ? enPath : frPath;

  const title = `${params.name} — Minecraft ${params.minecraft} (${params.loaderLabel})`;
  const description =
    params.welcome.trim() ||
    (params.locale === 'en'
      ? `Join ${params.name} on Launched (${params.minecraft} · ${params.loaderLabel}). One-click sync and launch.`
      : `Rejoignez ${params.name} sur Launched (${params.minecraft} · ${params.loaderLabel}). Synchronisation et lancement en un clic.`);

  return {
    metadataBase: SITE_ORIGIN,
    title,
    description,
    alternates: buildAlternates(frPath, enPath, params.locale),
    ...buildSocialMetadata({ locale: params.locale, title, description, path: currentPath }),
  };
}
