'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Download, Server } from 'lucide-react';
import HeroLauncherPreview from '@/components/showcase/HeroLauncherPreview';
import SeasonalLogoDecoration from '@/components/seasonal/SeasonalLogoDecoration';
import { SeasonalBurstLayer } from '@/components/seasonal/SeasonalAccents';
import { useLogoSeason } from '@/hooks/useLogoSeason';
import { useSeasonalBurst } from '@/hooks/useSeasonalBurst';
import { useOSDetection } from '@/hooks/useOSDetection';
import styles from '@/components/seasonal/seasonal.module.css';
import { resolveDownloadForOs, type GitHubRelease } from '@/lib/github';
import { PUBLIC_ROUTES } from '@/lib/i18n/routes';
import type { Dictionary, Locale } from '@/lib/i18n/types';
import type { PublicSession } from '@/lib/public-sessions';

export default function HeroShowcase({
  locale,
  copy,
  sizeUnit,
  release,
  publicSessions,
}: {
  locale: Locale;
  copy: Dictionary['home'];
  sizeUnit: string;
  release: GitHubRelease | null;
  publicSessions: PublicSession[];
}) {
  const os = useOSDetection();
  const season = useLogoSeason();
  const { bursts, trigger } = useSeasonalBurst(season);
  const downloadInfo = resolveDownloadForOs(release, os, PUBLIC_ROUTES.downloads[locale]);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-20 pt-10 sm:px-8 sm:pt-14 lg:pt-16">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center gap-3.5">
            <span
              onClick={() => trigger('valentine', 'hero-logo', 3)}
              className={`relative inline-flex rounded-xl transition-shadow ${
                season === 'valentine' ? `${styles.roseHalo} cursor-pointer` : ''
              }`}
            >
              <Image
                src="/logo.png"
                alt="Launched"
                width={48}
                height={48}
                preload={true}
                className="size-12 rounded-xl border border-white/10 bg-brand-navy p-0.5"
              />
              <SeasonalLogoDecoration />
              {season === 'valentine' && <SeasonalBurstLayer bursts={bursts} />}
            </span>
            {release && <span className="text-xs font-mono text-zinc-400">{release.version}</span>}
          </div>

          <div className="space-y-4">
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.06]">
              {copy.heroTitle}
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-zinc-400">{copy.heroSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span
              className="relative inline-flex"
              onMouseEnter={() => trigger('winter', 'hero-cta', 4)}
            >
              <a
                href={downloadInfo.url}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-neutral-950 transition hover:bg-zinc-200"
              >
                <Download className="size-4" aria-hidden="true" />
                <span>{copy.heroPrimaryDownload}</span>
              </a>
              {season === 'winter' && <SeasonalBurstLayer bursts={bursts} />}
            </span>

            <Link
              href={PUBLIC_ROUTES.servers[locale]}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-5 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.07]"
            >
              <Server className="size-4 text-zinc-300" aria-hidden="true" />
              <span>{copy.heroServersCta}</span>
            </Link>

            <Link
              href={PUBLIC_ROUTES.downloads[locale]}
              className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-medium text-zinc-400 hover:text-white transition"
            >
              <span>{copy.heroAllDownloads}</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <p className="text-xs text-zinc-500">
            {downloadInfo.tag ? `${downloadInfo.tag} — ` : ''}
            {copy.heroPlatformsLine}
          </p>
        </div>

        <div className="lg:col-span-7">
          <HeroLauncherPreview
            copy={copy.preview}
            sizeUnit={sizeUnit}
            publicSessions={publicSessions}
          />
        </div>
      </div>
    </section>
  );
}
