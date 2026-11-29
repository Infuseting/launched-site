import LegalPageView from '@/components/legal/LegalPageView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata = buildPublicMetadata('privacy', 'fr');

export default function ConfidentialitePage() {
  return <LegalPageView docKey="privacy" locale="fr" />;
}
