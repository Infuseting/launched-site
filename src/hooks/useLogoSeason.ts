'use client';

import { useSyncExternalStore } from 'react';
import {
  getLogoSeason,
  getLogoSeasonPreview,
  LOGO_SEASONS,
  type LogoSeason,
} from '@/lib/logo-season';

let devSeasonOverride: LogoSeason | null = null;
const previewListeners = new Set<() => void>();

/**
 * Dev-only helper to switch seasonal themes/easter-eggs instantaneously at
 * runtime (pass `null` to return to the automatic local calendar).
 */
export function setLogoSeasonPreview(season: LogoSeason | null): void {
  if (process.env.NODE_ENV !== 'development') return;
  if (season !== null && !LOGO_SEASONS.includes(season)) return;
  devSeasonOverride = season;
  for (const listener of previewListeners) {
    listener();
  }
}

declare global {
  interface Window {
    setSeason?: (season: LogoSeason | null) => void;
  }
}

function getSnapshot(): LogoSeason {
  if (process.env.NODE_ENV === 'development') {
    if (devSeasonOverride !== null) return devSeasonOverride;
    const preview = getLogoSeasonPreview(window.location.search);
    if (preview !== null) return preview;
  }
  return getLogoSeason(new Date());
}

function subscribe(onChange: () => void) {
  if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
    window.setSeason = setLogoSeasonPreview;
  }
  previewListeners.add(onChange);
  const timer = window.setInterval(onChange, 60_000);
  window.addEventListener('focus', onChange);
  window.addEventListener('pageshow', onChange);
  window.addEventListener('popstate', onChange);
  return () => {
    previewListeners.delete(onChange);
    window.clearInterval(timer);
    window.removeEventListener('focus', onChange);
    window.removeEventListener('pageshow', onChange);
    window.removeEventListener('popstate', onChange);
  };
}

/** SSR stays normal; the browser selects the current theme and updates an open tab. */
export function useLogoSeason() {
  return useSyncExternalStore(subscribe, getSnapshot, (): LogoSeason => 'normal');
}
