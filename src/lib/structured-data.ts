import { FAQ_ITEMS } from './faq-data';
import type { GitHubRelease } from './github';
import { getLocalizedServerPath, PUBLIC_ROUTES } from './i18n/routes';
import type { Locale } from './i18n/types';
import type { PublicSession } from './public-sessions';
import {
  APP_LICENSE_URL,
  DISCORD_INVITE_URL,
  GITHUB_RELEASES_URL,
  GITHUB_REPO_URL,
  SITE_URL,
} from './site';

export function buildOrganizationAndWebsiteJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Launched',
        url: SITE_URL,
        logo: `${SITE_URL}/branding/icon-512.png`,
        sameAs: [GITHUB_REPO_URL, DISCORD_INVITE_URL],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'Launched',
        inLanguage: locale === 'en' ? 'en-US' : 'fr-FR',
        publisher: { '@id': `${SITE_URL}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}${PUBLIC_ROUTES.servers[locale]}?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function buildSoftwareApplicationJsonLd(locale: Locale, release: GitHubRelease | null) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Launched',
    applicationCategory: 'GameApplication',
    operatingSystem: 'Windows 10, Windows 11, macOS, Linux',
    inLanguage: locale === 'en' ? 'en-US' : 'fr-FR',
    license: APP_LICENSE_URL,
    downloadUrl: `${SITE_URL}${PUBLIC_ROUTES.downloads[locale]}`,
    releaseNotes: release?.htmlUrl ?? GITHUB_RELEASES_URL,
    ...(release?.version ? { softwareVersion: release.version } : {}),
    description:
      locale === 'en'
        ? 'Multi-instance Minecraft launcher featuring shared .minecraft deduplication, Vanilla/Fabric/Forge/NeoForge support, Microsoft OAuth2, 3D Skin Studio, and SFTP creator tools.'
        : 'Launcher Minecraft multi-instances avec dédoublonnement .minecraft, support Vanilla/Fabric/Forge/NeoForge, connexion Microsoft OAuth2, Studio Skin 3D et gestion SFTP créateur.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR',
    },
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

export function buildFaqPageJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS[locale].map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(items: ReadonlyArray<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildDirectoryItemListJsonLd(locale: Locale, sessions: PublicSession[]) {
  const path = PUBLIC_ROUTES.servers[locale];
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: locale === 'en' ? 'Public Launched Sessions' : 'Serveurs et sessions publiques Launched',
    url: `${SITE_URL}${path}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: sessions.length,
      itemListElement: sessions.map((session, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: session.name,
        url: `${SITE_URL}${getLocalizedServerPath(session.slug, locale)}`,
      })),
    },
  };
}
