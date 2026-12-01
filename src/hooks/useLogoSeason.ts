'use client';

import { useSyncExternalStore } from 'react';
import { getLogoSeason, getLogoSeasonPreview, type LogoSeason } from '@/lib/logo-season';

function getSnapshot(): LogoSeason {
  if (process.env.NODE_ENV === 'development') {
    const preview = getLogoSeasonPreview(window.location.search);
    if (preview !== null) return preview;
  }
  return getLogoSeason(new Date());
}

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  window.addEventListener('focus', onChange);
  window.addEventListener('pageshow', onChange);
  window.addEventListener('popstate', onChange);
  return () => {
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
