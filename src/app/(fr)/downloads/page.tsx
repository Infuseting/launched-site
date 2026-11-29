import DownloadsView from '@/components/downloads/DownloadsView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata = buildPublicMetadata('downloads', 'fr');

export default function FrenchDownloadsPage() {
  return <DownloadsView locale="fr" />;
}
