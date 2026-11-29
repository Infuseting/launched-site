import { Suspense } from 'react';
import { JsonLd } from '@/components/JsonLd';
import ServersDirectory from '@/components/servers/ServersDirectory';
import { getDictionary, type Locale } from '@/lib/i18n';
import { PUBLIC_ROUTES } from '@/lib/i18n/routes';
import { getPublicSessions } from '@/lib/public-sessions';
import { buildBreadcrumbJsonLd, buildDirectoryItemListJsonLd } from '@/lib/structured-data';

export default async function ServersView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const copy = dict.servers;
  const result = await getPublicSessions();

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-10 sm:px-8 sm:pt-14 space-y-10">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: dict.footer.home, path: PUBLIC_ROUTES.home[locale] },
          { name: copy.title, path: PUBLIC_ROUTES.servers[locale] },
        ])}
      />
      {result.status === 'ok' && (
        <JsonLd data={buildDirectoryItemListJsonLd(locale, result.sessions)} />
      )}

      <div className="max-w-3xl space-y-3">
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">{copy.title}</h1>
        <p className="text-base sm:text-lg leading-relaxed text-zinc-400">{copy.subtitle}</p>
      </div>

      <Suspense
        fallback={
          <div className="surface-card rounded-3xl p-8 text-sm text-zinc-400">{copy.title}...</div>
        }
      >
        <ServersDirectory
          sessions={result.sessions}
          dbUnavailable={result.status === 'unavailable'}
          locale={locale}
          copy={copy}
        />
      </Suspense>
    </main>
  );
}
