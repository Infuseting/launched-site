import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { AppDialogProvider } from '@/components/AppDialogProvider';
import { PrivacyPreferencesProvider } from '@/components/PrivacyPreferencesProvider';
import StarfieldBackdrop from '@/components/layout/StarfieldBackdrop';
import { fontClassNames } from '@/lib/fonts';
import { getDictionary } from '@/lib/i18n';
import { NOINDEX_ROBOTS } from '@/lib/seo';
import { SITE_ORIGIN } from '@/lib/site';
import '../globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'dark',
  themeColor: '#142447',
};

export const metadata: Metadata = {
  metadataBase: SITE_ORIGIN,
  title: {
    default: 'Espace Launched',
    template: '%s | Launched',
  },
  robots: NOINDEX_ROBOTS,
};

const dict = getDictionary('fr');

export default function AppWorkspaceLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr" className={`${fontClassNames} font-sans h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#050505] text-white">
        <AppDialogProvider>
          <PrivacyPreferencesProvider
            locale="fr"
            copy={dict.privacyNotice}
            hideFloatingBanner={true}
          >
            <StarfieldBackdrop />
            <div className="relative z-10 flex flex-1 flex-col">{children}</div>
            <div className="noise-overlay" aria-hidden="true" />
          </PrivacyPreferencesProvider>
        </AppDialogProvider>
      </body>
    </html>
  );
}
