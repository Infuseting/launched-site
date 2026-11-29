import ServersView from '@/components/servers/ServersView';
import { buildPublicMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPublicMetadata('servers', 'fr');

export default function FrenchServersPage() {
  return <ServersView locale="fr" />;
}
