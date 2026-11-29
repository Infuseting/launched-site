import Link from 'next/link';
import { ArrowLeft, Download, ExternalLink, Link as LinkIcon, Play } from 'lucide-react';
import { JsonLd } from '@/components/JsonLd';
import { getDictionary, type Locale } from '@/lib/i18n';
import { getLocalizedServerPath, PUBLIC_ROUTES } from '@/lib/i18n/routes';
import { formatLoaderLabel, type PublicSession } from '@/lib/public-sessions';
import { buildBreadcrumbJsonLd } from '@/lib/structured-data';

export default function ServerDetailView({
  session,
  locale,
}: {
  session: PublicSession;
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const copy = dict.servers;
  const loaderLabel = formatLoaderLabel(session.loader, session.loaderVersion);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-24 pt-10 sm:px-8 sm:pt-14 space-y-10">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: dict.footer.home, path: PUBLIC_ROUTES.home[locale] },
          { name: copy.title, path: PUBLIC_ROUTES.servers[locale] },
          { name: session.name, path: getLocalizedServerPath(session.slug, locale) },
        ])}
      />

      <Link
        href={PUBLIC_ROUTES.servers[locale]}
        className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>{copy.detail.backToList}</span>
      </Link>

      <article className="surface-card rounded-2xl p-6 sm:p-10 space-y-8">
        <header className="space-y-4 border-b border-white/10 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
              {copy.publicBadge}
            </span>
            {session.crack && (
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                {copy.crackBadge}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white break-words">
            {session.name}
          </h1>

          {session.welcome && (
            <p className="text-base leading-relaxed text-zinc-300">{session.welcome}</p>
          )}
        </header>

        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
          <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
            <dt className="text-xs text-zinc-500">{copy.detail.minecraftLabel}</dt>
            <dd className="mt-1 font-mono font-semibold text-white">{session.minecraft}</dd>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
            <dt className="text-xs text-zinc-500">{copy.detail.loaderLabel}</dt>
            <dd className="mt-1 font-mono font-semibold text-blue-300">{loaderLabel}</dd>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
            <dt className="text-xs text-zinc-500">{copy.detail.accessLabel}</dt>
            <dd className="mt-1 font-medium text-emerald-300">{copy.detail.publicAccessValue}</dd>
          </div>
          {session.hostname && (
            <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
              <dt className="text-xs text-zinc-500">{copy.detail.hostnameLabel}</dt>
              <dd className="mt-1 font-mono text-white break-all">{session.hostname}</dd>
            </div>
          )}
        </dl>

        {session.credits && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs text-zinc-400">
            <span className="font-semibold text-zinc-300">{copy.detail.creditsLabel} : </span>
            <span>{session.credits}</span>
          </div>
        )}

        {session.links.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold text-zinc-400">{copy.detail.linksLabel}</h2>
            <div className="flex flex-wrap gap-2">
              {session.links.map((link) => (
                <a
                  key={`${link.name}-${link.url}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow ugc"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white hover:border-white/25 transition"
                >
                  <span>{link.name}</span>
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={`launched://session/${encodeURIComponent(session.slug)}`}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-7 py-3 text-sm font-black text-neutral-950 transition hover:brightness-105"
          >
            <Play className="size-4 fill-current" aria-hidden="true" />
            <span>{copy.detail.launchDirect}</span>
          </a>

          <Link
            href={`/launch/${encodeURIComponent(session.slug)}`}
            rel="nofollow"
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white hover:border-white/30 transition"
          >
            <LinkIcon className="size-4" aria-hidden="true" />
            <span>{copy.detail.launchWeb}</span>
          </Link>
        </div>
      </article>

      <aside className="surface-card rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-white">{copy.detail.needLauncherTitle}</h2>
          <p className="text-sm text-zinc-400">{copy.detail.needLauncherBody}</p>
        </div>
        <Link
          href={PUBLIC_ROUTES.downloads[locale]}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-neutral-950 hover:bg-zinc-200 transition"
        >
          <Download className="size-4" aria-hidden="true" />
          <span>{copy.detail.downloadLauncher}</span>
        </Link>
      </aside>
    </main>
  );
}
