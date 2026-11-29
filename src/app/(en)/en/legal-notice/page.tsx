import LegalPageView from '@/components/legal/LegalPageView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata = buildPublicMetadata('legal', 'en');

export default function EnglishLegalNoticePage() {
  return <LegalPageView docKey="legal" locale="en" />;
}
