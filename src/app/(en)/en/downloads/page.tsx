import DownloadsView from '@/components/downloads/DownloadsView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata = buildPublicMetadata('downloads', 'en');

export default function EnglishDownloadsPage() {
  return <DownloadsView locale="en" />;
}
