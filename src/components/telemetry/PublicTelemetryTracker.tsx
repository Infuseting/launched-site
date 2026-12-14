'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/lib/i18n';
import { sendTelemetry } from '@/lib/telemetry/client';

export default function PublicTelemetryTracker({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    const key = `${locale}:${pathname}`;
    if (lastTrackedRef.current === key) return;
    lastTrackedRef.current = key;
    sendTelemetry({ event: 'web_page_view', route: pathname, locale });
  }, [pathname, locale]);

  return null;
}
