'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, Search, Server } from 'lucide-react';
import PublicSessionCard from '@/components/servers/PublicSessionCard';
import type { Dictionary, Locale } from '@/lib/i18n/types';
import type { LoaderKind, PublicSession } from '@/lib/public-sessions';

const LOADER_FILTERS: { id: 'all' | LoaderKind; label: string }[] = [
  { id: 'fabric', label: 'Fabric' },
  { id: 'forge', label: 'Forge' },
  { id: 'neoforge', label: 'NeoForge' },
  { id: 'vanilla', label: 'Vanilla' },
  { id: 'quilt', label: 'Quilt' },
];

export default function ServersDirectory({
  sessions,
  dbUnavailable,
  locale,
  copy,
}: {
  sessions: PublicSession[];
  dbUnavailable: boolean;
  locale: Locale;
  copy: Dictionary['servers'];
}) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [loaderFilter, setLoaderFilter] = useState<'all' | LoaderKind>(() => {
    const raw = searchParams.get('loader');
    return LOADER_FILTERS.some((item) => item.id === raw) ? (raw as LoaderKind) : 'all';
  });

  const syncQueryParams = (nextQ: string, nextLoader: 'all' | LoaderKind) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (nextQ.trim()) url.searchParams.set('q', nextQ.trim());
    else url.searchParams.delete('q');
    if (nextLoader !== 'all') url.searchParams.set('loader', nextLoader);
    else url.searchParams.delete('loader');
    window.history.replaceState(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
  };

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return sessions.filter((session) => {
      if (loaderFilter !== 'all' && session.loader !== loaderFilter) return false;
      if (!term) return true;
      return (
        session.name.toLowerCase().includes(term) ||
        session.slug.toLowerCase().includes(term) ||
        session.minecraft.toLowerCase().includes(term) ||
        (session.hostname?.toLowerCase().includes(term) ?? false)
      );
    });
  }, [sessions, query, loaderFilter]);

  if (dbUnavailable) {
    return (
      <div className="surface-card rounded-3xl p-8 sm:p-10 text-center space-y-3">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-amber-500/25 bg-amber-500/10 text-amber-300">
          <AlertCircle className="size-6" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-bold text-white">{copy.unavailableTitle}</h2>
        <p className="mx-auto max-w-lg text-sm leading-relaxed text-zinc-400">
          {copy.unavailableBody}
        </p>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="surface-card rounded-3xl border-dashed p-10 text-center space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-zinc-400">
          <Server className="size-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-white">{copy.emptyTitle}</h2>
          <p className="mx-auto max-w-md text-sm text-zinc-400">{copy.emptyBody}</p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition"
        >
          {copy.emptyCta}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="surface-card rounded-3xl p-4 sm:p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="servers-search" className="sr-only">
            {copy.searchLabel}
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500"
            aria-hidden="true"
          />
          <input
            id="servers-search"
            type="search"
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              setQuery(next);
              syncQueryParams(next, loaderFilter);
            }}
            placeholder={copy.searchPlaceholder}
            className="w-full rounded-xl border border-white/12 bg-black/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={loaderFilter === 'all'}
            onClick={() => {
              setLoaderFilter('all');
              syncQueryParams(query, 'all');
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              loaderFilter === 'all'
                ? 'bg-white text-neutral-950'
                : 'border border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25'
            }`}
          >
            {copy.allLoaders}
          </button>

          {LOADER_FILTERS.map((item) => {
            const active = loaderFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setLoaderFilter(item.id);
                  syncQueryParams(query, item.id);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'border border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <span className="ml-auto text-xs font-mono text-zinc-400">
            {filtered.length} {copy.countLabel}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card rounded-3xl p-8 text-center space-y-4">
          <p className="text-sm text-zinc-300">{copy.filteredEmptyTitle}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setLoaderFilter('all');
              syncQueryParams('', 'all');
            }}
            className="rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.1] cursor-pointer"
          >
            {copy.filteredEmptyReset}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filtered.map((session) => (
            <PublicSessionCard key={session.slug} session={session} locale={locale} copy={copy} />
          ))}
        </div>
      )}
    </div>
  );
}
