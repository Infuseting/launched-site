import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { JsonLd } from '@/components/JsonLd';
import DownloadsOsPanel from '@/components/downloads/DownloadsOsPanel';
import ReleaseNotesCard from '@/components/downloads/ReleaseNotesCard';
import { getLatestRelease, getRecentReleases } from '@/lib/github';
import { getDictionary, type Locale } from '@/lib/i18n';
import { PUBLIC_ROUTES } from '@/lib/i18n/routes';
import { GITHUB_RELEASES_URL } from '@/lib/site';
import { buildBreadcrumbJsonLd, buildSoftwareApplicationJsonLd } from '@/lib/structured-data';

export default async function DownloadsView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const copy = dict.downloads;
  const [release, recent] = await Promise.all([getLatestRelease(), getRecentReleases(4)]);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-10 sm:px-8 sm:pt-14 space-y-12">
      <JsonLd data={buildSoftwareApplicationJsonLd(locale, release)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: dict.footer.home, path: PUBLIC_ROUTES.home[locale] },
          { name: copy.title, path: PUBLIC_ROUTES.downloads[locale] },
        ])}
      />

      <div className="space-y-6">
        <Link
          href={PUBLIC_ROUTES.home[locale]}
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>{copy.backHome}</span>
        </Link>

        <div className="space-y-3 max-w-3xl">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
            {copy.title}
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-zinc-400">{copy.subtitle}</p>
        </div>
      </div>

      <DownloadsOsPanel copy={copy} release={release} />

      <ReleaseNotesCard locale={locale} copy={copy} latest={release} recent={recent} />

      <section className="border-t border-white/10 pt-8 space-y-2">
        <h2 className="text-base font-bold text-white">{copy.helpTitle}</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-zinc-400">
          {copy.helpBody}{' '}
          <a
            href={GITHUB_RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 underline underline-offset-4"
          >
            {copy.helpLinkText}
          </a>
          .
        </p>
      </section>
    </main>
  );
}
