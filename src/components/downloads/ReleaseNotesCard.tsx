import { ExternalLink } from 'lucide-react';
import type { GitHubRelease } from '@/lib/github';
import type { Dictionary, Locale } from '@/lib/i18n/types';
import { parseReleaseNotes, type InlineToken } from '@/lib/markdown-notes';

function InlineTokens({ tokens }: { tokens: InlineToken[] }) {
  return (
    <>
      {tokens.map((token, idx) => {
        if (token.type === 'code') {
          return (
            <code
              key={idx}
              className="rounded bg-white/10 px-1.5 py-0.5 text-xs font-mono text-blue-300"
            >
              {token.value}
            </code>
          );
        }
        if (token.type === 'strong') {
          return (
            <strong key={idx} className="font-semibold text-white">
              {token.value}
            </strong>
          );
        }
        if (token.type === 'link') {
          return (
            <a
              key={idx}
              href={token.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 underline underline-offset-4"
            >
              {token.label}
            </a>
          );
        }
        return <span key={idx}>{token.value}</span>;
      })}
    </>
  );
}

export default function ReleaseNotesCard({
  locale,
  copy,
  latest,
  recent,
}: {
  locale: Locale;
  copy: Dictionary['downloads'];
  latest: GitHubRelease | null;
  recent: GitHubRelease[];
}) {
  const blocks = latest?.body ? parseReleaseNotes(latest.body) : [];
  const formatDate = (iso: string | null) => {
    if (!iso) return null;
    try {
      return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'fr-FR', {
        dateStyle: 'long',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <section className="surface-card lg:col-span-8 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              {copy.notesHeading} {latest ? `— ${latest.version}` : ''}
            </h2>
            {latest?.publishedAt && (
              <p className="mt-1 text-xs text-zinc-400">
                {copy.publishedOn} {formatDate(latest.publishedAt)}
              </p>
            )}
          </div>
          {latest && (
            <a
              href={latest.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300"
            >
              <span>GitHub</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        {blocks.length > 0 ? (
          <div className="space-y-4 text-sm leading-relaxed text-zinc-300">
            {blocks.map((block, idx) => {
              if (block.type === 'heading') {
                return block.level === 2 ? (
                  <h3 key={idx} className="pt-2 text-base font-bold text-white">
                    <InlineTokens tokens={block.tokens} />
                  </h3>
                ) : (
                  <h4 key={idx} className="pt-1 text-sm font-semibold text-zinc-200">
                    <InlineTokens tokens={block.tokens} />
                  </h4>
                );
              }
              if (block.type === 'list') {
                return (
                  <ul key={idx} className="list-disc pl-5 space-y-1.5 text-zinc-300">
                    {block.items.map((item, itemIdx) => (
                      <li key={itemIdx}>
                        <InlineTokens tokens={item} />
                      </li>
                    ))}
                  </ul>
                );
              }
              return (
                <p key={idx}>
                  <InlineTokens tokens={block.tokens} />
                </p>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-zinc-400">{copy.noNotes}</p>
        )}
      </section>

      <aside className="surface-card lg:col-span-4 rounded-3xl p-6 sm:p-8 space-y-5">
        <h2 className="text-lg font-bold text-white">{copy.olderReleasesHeading}</h2>
        {recent.length > 0 ? (
          <ul className="space-y-3">
            {recent.map((rel) => (
              <li key={rel.version}>
                <a
                  href={rel.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs transition hover:border-white/25 hover:bg-white/[0.05]"
                >
                  <div>
                    <p className="font-mono font-semibold text-white">{rel.version}</p>
                    {rel.publishedAt && (
                      <p className="text-[11px] text-zinc-500">{formatDate(rel.publishedAt)}</p>
                    )}
                  </div>
                  <ExternalLink className="size-3.5 text-zinc-400" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-zinc-500">{copy.unavailableVersion}</p>
        )}
      </aside>
    </div>
  );
}
