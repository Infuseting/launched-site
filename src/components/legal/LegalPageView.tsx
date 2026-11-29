import Link from 'next/link';
import { ArrowLeft, Globe, ShieldCheck } from 'lucide-react';
import { JsonLd } from '@/components/JsonLd';
import { getDictionary, type Locale } from '@/lib/i18n';
import { PUBLIC_ROUTES } from '@/lib/i18n/routes';
import { getLegalDocument, type LegalDocumentKey } from '@/lib/legal-content';
import { buildBreadcrumbJsonLd } from '@/lib/structured-data';

export default function LegalPageView({
  docKey,
  locale,
}: {
  docKey: LegalDocumentKey;
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const doc = getLegalDocument(docKey, locale);
  const targetLocale: Locale = locale === 'fr' ? 'en' : 'fr';

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-24 pt-10 sm:px-8 sm:pt-14 space-y-10">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: dict.footer.home, path: PUBLIC_ROUTES.home[locale] },
          { name: doc.title, path: PUBLIC_ROUTES[docKey][locale] },
        ])}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={PUBLIC_ROUTES.home[locale]}
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>{dict.downloads.backHome}</span>
        </Link>

        <Link
          href={PUBLIC_ROUTES[docKey][targetLocale]}
          hrefLang={targetLocale}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-zinc-200 hover:border-white/25 transition"
        >
          <Globe className="size-3.5 text-blue-400" aria-hidden="true" />
          <span>{targetLocale === 'en' ? 'English version' : 'Version française'}</span>
        </Link>
      </div>

      <article className="surface-card rounded-3xl p-6 sm:p-10 space-y-8">
        <header className="space-y-3 border-b border-white/10 pb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            <span>
              {doc.updatedLabel} : {doc.updatedDate}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">{doc.title}</h1>
          <p className="text-sm sm:text-base leading-relaxed text-zinc-400">{doc.subtitle}</p>
        </header>

        <nav
          aria-label={dict.legal.tocLabel}
          className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs"
        >
          {doc.sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="rounded-lg px-2.5 py-1 text-zinc-300 hover:bg-white/5 hover:text-white transition"
            >
              {section.title}
            </a>
          ))}
        </nav>

        <div className="space-y-8">
          {doc.sections.map((section) => (
            <section key={section.id} id={section.id} className="space-y-3">
              <h2 className="text-lg font-bold text-white">{section.title}</h2>
              {section.paragraphs.map((paragraph, idx) => (
                <p key={idx} className="text-sm leading-relaxed text-zinc-300">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-zinc-300">
                  {section.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
