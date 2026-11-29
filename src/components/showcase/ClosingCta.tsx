import Link from 'next/link';
import { Download } from 'lucide-react';
import { PUBLIC_ROUTES } from '@/lib/i18n/routes';
import type { Dictionary, Locale } from '@/lib/i18n/types';
import { DISCORD_INVITE_URL } from '@/lib/site';

export default function ClosingCta({
  locale,
  copy,
}: {
  locale: Locale;
  copy: Dictionary['home']['closing'];
}) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-20 pt-8 sm:px-8">
      <div className="border-t border-white/10 pt-12 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {copy.heading}
          </h2>
          <p className="text-sm sm:text-base text-zinc-400">{copy.subheading}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={PUBLIC_ROUTES.downloads[locale]}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-neutral-950 transition hover:bg-zinc-200"
          >
            <Download className="size-4" aria-hidden="true" />
            <span>{copy.primaryCta}</span>
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            {copy.dashboardCta}
          </Link>
          <a
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:text-white"
          >
            {copy.discordCta}
          </a>
        </div>
      </div>
    </section>
  );
}
