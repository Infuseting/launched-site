import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ServerDetailView from '@/components/servers/ServerDetailView';
import { getDictionary } from '@/lib/i18n';
import { formatLoaderLabel, getPublicSessionBySlug } from '@/lib/public-sessions';
import { buildServerDetailMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublicSessionBySlug(slug);
  if (result.status !== 'ok' || !result.session) {
    return { title: 'Serveur introuvable', robots: { index: false, follow: false } };
  }
  const s = result.session;
  return buildServerDetailMetadata({
    slug: s.slug,
    name: s.name,
    minecraft: s.minecraft,
    loaderLabel: formatLoaderLabel(s.loader, s.loaderVersion),
    welcome: s.welcome,
    locale: 'fr',
  });
}

export default async function FrenchServerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getPublicSessionBySlug(slug);

  if (result.status === 'unavailable') {
    const dict = getDictionary('fr');
    return (
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-20 sm:px-8">
        <div className="surface-card rounded-3xl p-8 text-center space-y-2">
          <h1 className="text-xl font-bold text-white">{dict.servers.unavailableTitle}</h1>
          <p className="text-sm text-zinc-400">{dict.servers.unavailableBody}</p>
        </div>
      </main>
    );
  }

  if (!result.session) notFound();
  return <ServerDetailView session={result.session} locale="fr" />;
}
