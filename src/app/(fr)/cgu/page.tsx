import LegalPageView from '@/components/legal/LegalPageView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata = buildPublicMetadata('terms', 'fr');

export default function CguPage() {
  return <LegalPageView docKey="terms" locale="fr" />;
}
