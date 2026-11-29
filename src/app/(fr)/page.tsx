import HomeView from '@/components/showcase/HomeView';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata = buildPublicMetadata('home', 'fr');

export default function FrenchHomePage() {
  return <HomeView locale="fr" />;
}
