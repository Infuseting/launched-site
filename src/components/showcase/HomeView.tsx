import { JsonLd } from '@/components/JsonLd';
import ClosingCta from '@/components/showcase/ClosingCta';
import FaqAccordion from '@/components/showcase/FaqAccordion';
import FeaturesSection from '@/components/showcase/FeaturesSection';
import HeroShowcase from '@/components/showcase/HeroShowcase';
import { getLatestRelease } from '@/lib/github';
import { getDictionary, type Locale } from '@/lib/i18n';
import { getPublicSessions } from '@/lib/public-sessions';
import {
  buildFaqPageJsonLd,
  buildOrganizationAndWebsiteJsonLd,
  buildSoftwareApplicationJsonLd,
} from '@/lib/structured-data';

export default async function HomeView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [release, sessionsResult] = await Promise.all([getLatestRelease(), getPublicSessions()]);

  return (
    <main className="flex flex-1 flex-col">
      <JsonLd data={buildOrganizationAndWebsiteJsonLd(locale)} />
      <JsonLd data={buildSoftwareApplicationJsonLd(locale, release)} />
      <JsonLd data={buildFaqPageJsonLd(locale)} />

      <HeroShowcase
        locale={locale}
        copy={dict.home}
        sizeUnit={dict.downloads.sizeUnit}
        release={release}
        publicSessions={sessionsResult.sessions}
      />
      <FeaturesSection copy={dict.home.features} />
      <FaqAccordion locale={locale} copy={dict.home.faq} />
      <ClosingCta locale={locale} copy={dict.home.closing} />
    </main>
  );
}
