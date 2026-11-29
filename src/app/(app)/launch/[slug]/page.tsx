import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PublicFooter from '@/components/layout/PublicFooter';
import PublicNavbar from '@/components/layout/PublicNavbar';
import LaunchSession from '@/components/LaunchSession';
import { getDictionary } from '@/lib/i18n';
import { NOINDEX_ROBOTS } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Ouvrir une session',
  robots: NOINDEX_ROBOTS,
};

export default async function LaunchPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound();

  const dict = getDictionary('fr');

  return (
    <>
      <PublicNavbar locale="fr" copy={dict.nav} />
      <LaunchSession slug={slug} />
      <PublicFooter locale="fr" copy={dict.footer} />
    </>
  );
}
