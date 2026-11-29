import type { MetadataRoute } from 'next';
import { getLocalizedServerPath, PUBLIC_ROUTES } from '@/lib/i18n/routes';
import type { PublicRouteKey } from '@/lib/i18n/types';
import { getPublicSessions } from '@/lib/public-sessions';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

const ROUTE_CONFIG: Record<
  PublicRouteKey,
  { changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }
> = {
  home: { changeFrequency: 'weekly', priority: 1 },
  downloads: { changeFrequency: 'weekly', priority: 0.9 },
  servers: { changeFrequency: 'daily', priority: 0.9 },
  legal: { changeFrequency: 'yearly', priority: 0.3 },
  privacy: { changeFrequency: 'yearly', priority: 0.4 },
  terms: { changeFrequency: 'yearly', priority: 0.3 },
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const key of Object.keys(PUBLIC_ROUTES) as PublicRouteKey[]) {
    const frUrl = `${SITE_URL}${PUBLIC_ROUTES[key].fr}`;
    const enUrl = `${SITE_URL}${PUBLIC_ROUTES[key].en}`;
    const { changeFrequency, priority } = ROUTE_CONFIG[key];

    entries.push({
      url: frUrl,
      lastModified: now,
      changeFrequency,
      priority,
      alternates: { languages: { fr: frUrl, en: enUrl } },
    });
    entries.push({
      url: enUrl,
      lastModified: now,
      changeFrequency,
      priority: Math.max(0.2, Number((priority - 0.1).toFixed(1))),
      alternates: { languages: { fr: frUrl, en: enUrl } },
    });
  }

  const publicSessions = await getPublicSessions();
  if (publicSessions.status === 'ok') {
    for (const session of publicSessions.sessions) {
      const frUrl = `${SITE_URL}${getLocalizedServerPath(session.slug, 'fr')}`;
      const enUrl = `${SITE_URL}${getLocalizedServerPath(session.slug, 'en')}`;
      entries.push({
        url: frUrl,
        lastModified: session.updatedAt,
        changeFrequency: 'daily',
        priority: 0.7,
        alternates: { languages: { fr: frUrl, en: enUrl } },
      });
      entries.push({
        url: enUrl,
        lastModified: session.updatedAt,
        changeFrequency: 'daily',
        priority: 0.6,
        alternates: { languages: { fr: frUrl, en: enUrl } },
      });
    }
  }

  return entries;
}
