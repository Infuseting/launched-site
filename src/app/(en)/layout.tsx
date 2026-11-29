import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import PublicShell from '@/components/layout/PublicShell';
import { fontClassNames } from '@/lib/fonts';
import { getDictionary } from '@/lib/i18n';
import { SITE_ORIGIN } from '@/lib/site';
import '../globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'dark',
  themeColor: '#142447',
};

const dict = getDictionary('en');

export const metadata: Metadata = {
  metadataBase: SITE_ORIGIN,
  title: {
    default: dict.seo.homeTitle,
    template: '%s | Launched',
  },
  description: dict.seo.homeDescription,
  keywords: [
    'Launched',
    'Minecraft launcher',
    'multi-instance Minecraft launcher',
    'Fabric',
    'Forge',
    'NeoForge',
    'Minecraft modpack SFTP',
  ],
  authors: [{ name: 'Infuseting' }],
  creator: 'Infuseting',
  publisher: 'Infuseting',
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/branding/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/branding/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png' }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
};

export default function EnglishRootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${fontClassNames} font-sans h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#050505] text-white">
        <PublicShell locale="en">{children}</PublicShell>
      </body>
    </html>
  );
}
