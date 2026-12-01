'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useLogoSeason } from '@/hooks/useLogoSeason';

export default function SeasonalFavicon() {
  const season = useLogoSeason();
  const pathname = usePathname();
  useEffect(() => {
    if (season === 'normal') return;
    const icons = Array.from(
      document.querySelectorAll<HTMLLinkElement>(
        'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]',
      ),
    );
    const previous = icons.map((icon) => ({
      icon,
      href: icon.href,
      type: icon.type,
      sizes: icon.sizes.value,
    }));
    for (const { icon } of previous) {
      icon.href = `/seasonal/logo-${season}.png`;
      icon.type = 'image/png';
      icon.sizes.value = '512x512';
    }
    return () => {
      for (const { icon, href, type, sizes } of previous) {
        icon.href = href;
        icon.type = type;
        icon.sizes.value = sizes;
      }
    };
  }, [season, pathname]);
  return null;
}
