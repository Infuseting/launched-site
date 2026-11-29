import LegalPageView from '@/components/legal/LegalPageView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata = buildPublicMetadata('privacy', 'en');

export default function EnglishPrivacyPage() {
  return <LegalPageView docKey="privacy" locale="en" />;
}
