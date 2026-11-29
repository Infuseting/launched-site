import LegalPageView from '@/components/legal/LegalPageView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata = buildPublicMetadata('terms', 'en');

export default function EnglishTermsPage() {
  return <LegalPageView docKey="terms" locale="en" />;
}
