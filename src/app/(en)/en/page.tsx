import HomeView from '@/components/showcase/HomeView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata = buildPublicMetadata('home', 'en');

export default function EnglishHomePage() {
  return <HomeView locale="en" />;
}
