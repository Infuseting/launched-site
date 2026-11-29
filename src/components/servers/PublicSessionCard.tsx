import Link from 'next/link';
import { ExternalLink, Link as LinkIcon, Play } from 'lucide-react';
import { getLocalizedServerPath } from '@/lib/i18n/routes';
import type { Dictionary, Locale } from '@/lib/i18n/types';
import { formatLoaderLabel, type PublicSession } from '@/lib/public-sessions';

export default function PublicSessionCard({
  session,
  locale,
  copy,
}: {
  session: PublicSession;
  locale: Locale;
  copy: Dictionary['servers'];
}) {
  const loaderLabel = formatLoaderLabel(session.loader, session.loaderVersion);
  const detailPath = getLocalizedServerPath(session.slug, locale);

  return (
    <article className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-5 transition-colors hover:border-white/20">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-white break-words">
              <Link href={detailPath} className="hover:text-blue-400 transition-colors">
                {session.name}
              </Link>
            </h2>
            {session.hostname && (
              <p className="mt-1 text-xs font-mono text-zinc-400 break-all">{session.hostname}</p>
            )}
          </div>

          <span className="shrink-0 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
            {copy.publicBadge}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-zinc-200">
            MC {session.minecraft}
          </span>
          <span className="rounded-lg border border-blue-500/25 bg-blue-500/10 px-2.5 py-1 text-blue-300">
            {loaderLabel}
          </span>
          {session.crack && (
            <span className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1 text-zinc-400">
              {copy.crackBadge}
            </span>
          )}
        </div>

        {session.welcome && (
          <p className="text-sm leading-relaxed text-zinc-400 line-clamp-2">{session.welcome}</p>
        )}

        {session.links.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {session.links.map((link) => (
              <a
                key={`${link.name}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer nofollow ugc"
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-white/25 hover:text-white transition"
              >
                <span>{link.name}</span>
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`launched://session/${encodeURIComponent(session.slug)}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-4 py-2 text-xs font-bold text-neutral-950 transition hover:brightness-105"
          >
            <Play className="size-3.5 fill-current" aria-hidden="true" />
            <span>{copy.launchBtn}</span>
          </a>

          <Link
            href={`/launch/${encodeURIComponent(session.slug)}`}
            rel="nofollow"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-white/25 hover:text-white transition"
          >
            <LinkIcon className="size-3.5" aria-hidden="true" />
            <span>{copy.webLinkBtn}</span>
          </Link>
        </div>

        <Link
          href={detailPath}
          className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition"
        >
          {copy.detailsBtn}
        </Link>
      </div>
    </article>
  );
}
