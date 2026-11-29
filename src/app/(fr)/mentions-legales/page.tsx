import LegalPageView from '@/components/legal/LegalPageView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata = buildPublicMetadata('legal', 'fr');

export default function MentionsLegalesPage() {
  return <LegalPageView docKey="legal" locale="fr" />;
}
