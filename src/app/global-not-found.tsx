import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'dark',
  themeColor: '#142447',
};

export const metadata: Metadata = {
  title: '404 — Page introuvable | Launched',
  description: 'La page demandée est introuvable.',
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="fr" className={`${inter.variable} font-sans h-full antialiased`}>
      <body className="min-h-full flex flex-col items-center justify-center bg-[#050505] text-white px-6 text-center">
        <div className="max-w-md space-y-5">
          <p className="text-xs font-mono uppercase tracking-widest text-blue-400">404</p>
          <h1 className="text-3xl font-black tracking-tight">Page introuvable</h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            Cette adresse n’existe pas ou a été déplacée. Revenez à l’accueil pour explorer
            Launched.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-full bg-white px-6 py-2.5 text-xs font-bold text-neutral-950 hover:bg-zinc-200 transition"
            >
              Accueil (FR)
            </Link>
            <Link
              href="/en"
              className="inline-flex min-h-11 items-center rounded-full border border-white/15 bg-white/[0.04] px-6 py-2.5 text-xs font-semibold text-white hover:border-white/30 transition"
            >
              Home (EN)
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
