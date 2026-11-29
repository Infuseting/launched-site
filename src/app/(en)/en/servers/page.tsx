import ServersView from '@/components/servers/ServersView';
import { buildPublicMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = buildPublicMetadata('servers', 'en');

export default function EnglishServersPage() {
  return <ServersView locale="en" />;
}
