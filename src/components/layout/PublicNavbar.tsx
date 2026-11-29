'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe, Menu, X } from 'lucide-react';
import Brand from '@/components/Brand';
import { usePrivacyPreferences } from '@/components/PrivacyPreferencesProvider';
import { getAlternatePathname, PUBLIC_ROUTES } from '@/lib/i18n/routes';
import type { Dictionary, Locale } from '@/lib/i18n/types';
import { DISCORD_INVITE_URL } from '@/lib/site';

export default function PublicNavbar({
  locale,
  copy,
}: {
  locale: Locale;
  copy: Dictionary['nav'];
}) {
  const pathname = usePathname() || PUBLIC_ROUTES.home[locale];
  const [user, setUser] = useState<{ username: string; avatar: string | null } | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { rememberLocaleIfAllowed } = usePrivacyPreferences();

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/auth/session', { credentials: 'include', signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated && data?.user) {
          setUser({ username: data.user.username, avatar: data.user.avatar });
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const targetLocale: Locale = locale === 'fr' ? 'en' : 'fr';
  const switchHref = getAlternatePathname(pathname, targetLocale);

  const navLinks = [
    { href: `${PUBLIC_ROUTES.home[locale]}#features`, label: copy.features, external: false },
    { href: PUBLIC_ROUTES.servers[locale], label: copy.servers, external: false },
    { href: PUBLIC_ROUTES.downloads[locale], label: copy.downloads, external: false },
    { href: DISCORD_INVITE_URL, label: copy.discord, external: true },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#050505]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
        <Link
          href={PUBLIC_ROUTES.home[locale]}
          className="text-lg font-extrabold tracking-tight text-white transition-colors hover:text-zinc-200"
        >
          <Brand />
        </Link>

        <nav aria-label={copy.navAriaLabel} className="hidden md:flex items-center gap-6">
          {navLinks.map((item) =>
            item.external ? (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm font-medium text-zinc-300 transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="inline-flex min-h-11 items-center text-sm font-medium text-zinc-300 transition-colors hover:text-white"
              >
                {item.label}
              </Link>
            ),
          )}

          <Link
            href={switchHref}
            hrefLang={targetLocale}
            aria-label={copy.switchLocaleLabel}
            onClick={() => rememberLocaleIfAllowed(targetLocale)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/12 px-2.5 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <Globe className="size-3.5 text-zinc-400" aria-hidden="true" />
            <span>{copy.switchLocaleShort}</span>
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex min-h-10 items-center rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
          >
            {user ? copy.mySpace : copy.creatorSpace}
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href={switchHref}
            hrefLang={targetLocale}
            aria-label={copy.switchLocaleLabel}
            onClick={() => rememberLocaleIfAllowed(targetLocale)}
            className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-white/12 px-2.5 text-xs font-semibold text-zinc-200"
          >
            <Globe className="size-3.5 text-zinc-400" aria-hidden="true" />
            <span>{copy.switchLocaleShort}</span>
          </Link>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-public-nav"
            aria-label={mobileOpen ? copy.closeMenu : copy.openMenu}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-white/12 text-zinc-200 hover:text-white cursor-pointer"
          >
            {mobileOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-public-nav"
          aria-label={copy.mobileNavAriaLabel}
          className="border-t border-white/10 bg-[#050505] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </Link>
              ),
            )}
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500"
            >
              {user ? copy.mySpace : copy.creatorSpace}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
