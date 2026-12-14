import type { ReactNode } from 'react';
import { AppDialogProvider } from '@/components/AppDialogProvider';
import { PrivacyPreferencesProvider } from '@/components/PrivacyPreferencesProvider';
import PublicFooter from '@/components/layout/PublicFooter';
import PublicNavbar from '@/components/layout/PublicNavbar';
import StarfieldBackdrop from '@/components/layout/StarfieldBackdrop';
import PublicTelemetryTracker from '@/components/telemetry/PublicTelemetryTracker';
import { getDictionary, type Locale } from '@/lib/i18n';

export default function PublicShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const dict = getDictionary(locale);

  return (
    <AppDialogProvider>
      <PrivacyPreferencesProvider locale={locale} copy={dict.privacyNotice}>
        <StarfieldBackdrop />
        <PublicTelemetryTracker locale={locale} />
        <PublicNavbar locale={locale} copy={dict.nav} />
        <div className="relative z-10 flex flex-1 flex-col">{children}</div>
        <PublicFooter locale={locale} copy={dict.footer} />
        <div className="noise-overlay" aria-hidden="true" />
      </PrivacyPreferencesProvider>
    </AppDialogProvider>
  );
}
