'use client';

import Link from 'next/link';
import Brand from '@/components/Brand';
import { usePrivacyPreferences } from '@/components/PrivacyPreferencesProvider';
import {
  SeasonalEasterEgg,
  SeasonalEasterGrass,
  SeasonalFooterEyes,
  SeasonalFrostRim,
  SeasonalSpiderweb,
} from '@/components/seasonal/SeasonalAccents';
import { useLogoSeason } from '@/hooks/useLogoSeason';
import { PUBLIC_ROUTES } from '@/lib/i18n/routes';
import type { Dictionary, Locale } from '@/lib/i18n/types';
import { DISCORD_INVITE_URL, GITHUB_REPO_URL } from '@/lib/site';

export default function PublicFooter({
  locale,
  copy,
}: {
  locale: Locale;
  copy: Dictionary['footer'];
}) {
  const { openPreferences } = usePrivacyPreferences();
  const season = useLogoSeason();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#050505]">
      {season === 'winter' && <SeasonalFrostRim variant="footer" />}
      {season === 'halloween' && (
        <>
          <SeasonalSpiderweb className="absolute top-0 right-0 z-20 size-14" />
          <SeasonalFooterEyes />
        </>
      )}
      {season === 'easter' && (
        <>
          <SeasonalEasterEgg variant="mint" className="absolute -top-3 left-10 z-20" />
          <SeasonalEasterGrass />
        </>
      )}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <Link
              href={PUBLIC_ROUTES.home[locale]}
              className="inline-flex text-lg font-extrabold tracking-tight text-white"
            >
              <Brand />
            </Link>
            <p className="max-w-xs text-xs leading-relaxed text-zinc-400">{copy.tagline}</p>
            <p className="text-xs text-zinc-500">{copy.euNotice}</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-white">{copy.productTitle}</h2>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href={PUBLIC_ROUTES.home[locale]} className="hover:text-white transition">
                  {copy.home}
                </Link>
              </li>
              <li>
                <Link href={PUBLIC_ROUTES.servers[locale]} className="hover:text-white transition">
                  {copy.servers}
                </Link>
              </li>
              <li>
                <Link
                  href={PUBLIC_ROUTES.downloads[locale]}
                  className="hover:text-white transition"
                >
                  {copy.downloads}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition">
                  {copy.creatorSpace}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-white">{copy.legalTitle}</h2>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href={PUBLIC_ROUTES.legal[locale]} className="hover:text-white transition">
                  {copy.legalNotice}
                </Link>
              </li>
              <li>
                <Link href={PUBLIC_ROUTES.privacy[locale]} className="hover:text-white transition">
                  {copy.privacy}
                </Link>
              </li>
              <li>
                <Link href={PUBLIC_ROUTES.terms[locale]} className="hover:text-white transition">
                  {copy.terms}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="text-left text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  {copy.cookiePreferences}
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-white">{copy.communityTitle}</h2>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <a
                  href={DISCORD_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  {copy.discord}
                </a>
              </li>
              <li>
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  {copy.github}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>{copy.copyright}</p>
          <div className="flex items-center gap-4">
            <Link href={PUBLIC_ROUTES.home.fr} className="hover:text-zinc-300 transition">
              Français
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={PUBLIC_ROUTES.home.en} className="hover:text-zinc-300 transition">
              English
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
