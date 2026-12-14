'use client';

import { useEffect, useRef, useState } from 'react';
import { Apple, Check, Copy, Download, Monitor, Terminal } from 'lucide-react';
import { useOSDetection, type OS } from '@/hooks/useOSDetection';
import { PLATFORM_EXTENSIONS, type GitHubRelease, type GitHubReleaseAsset } from '@/lib/github';
import type { Dictionary } from '@/lib/i18n/types';
import { sendTelemetry } from '@/lib/telemetry/client';

function formatBytes(bytes: number, unit: string): string {
  if (!bytes) return '—';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} ${unit}`;
}

export default function DownloadsOsPanel({
  copy,
  release,
}: {
  copy: Dictionary['downloads'];
  release: GitHubRelease | null;
}) {
  const detectedOs = useOSDetection();
  const [copiedSha, setCopiedSha] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const platforms: {
    id: Exclude<OS, 'unknown'>;
    name: string;
    desc: string;
    prereq: string;
    icon: typeof Monitor;
    extensions: readonly string[];
    accent: string;
    verifyCmd: (fileName: string) => string;
  }[] = [
    {
      id: 'windows',
      name: copy.platforms.windows.name,
      desc: copy.platforms.windows.desc,
      prereq: copy.platforms.windows.prereq,
      icon: Monitor,
      extensions: PLATFORM_EXTENSIONS.windows,
      accent: 'text-blue-400',
      verifyCmd: (file) => `certutil -hashfile "${file}" SHA256`,
    },
    {
      id: 'macos',
      name: copy.platforms.macos.name,
      desc: copy.platforms.macos.desc,
      prereq: copy.platforms.macos.prereq,
      icon: Apple,
      extensions: PLATFORM_EXTENSIONS.macos,
      accent: 'text-zinc-100',
      verifyCmd: (file) => `shasum -a 256 "${file}"`,
    },
    {
      id: 'linux',
      name: copy.platforms.linux.name,
      desc: copy.platforms.linux.desc,
      prereq: copy.platforms.linux.prereq,
      icon: Terminal,
      extensions: PLATFORM_EXTENSIONS.linux,
      accent: 'text-orange-400',
      verifyCmd: (file) => `sha256sum "${file}"`,
    },
  ];

  const handleCopySha = async (sha: string) => {
    try {
      await navigator.clipboard.writeText(sha);
      setCopiedSha(sha);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedSha(null), 2000);
    } catch {
      // Clipboard blocked; full hash remains selectable in the UI.
    }
  };

  return (
    <>
      <p className="sr-only" role="status" aria-live="polite">
        {copiedSha ? copy.shaCopiedAnnouncement : ''}
      </p>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {platforms.map((platform) => {
          const isDetected = detectedOs === platform.id;
          const availableAssets = platform.extensions
            .map((ext) => ({
              ext,
              asset: release?.assets.find((a) => a.name.endsWith(ext)),
            }))
            .filter((item): item is { ext: string; asset: GitHubReleaseAsset } =>
              Boolean(item.asset),
            );

          const primaryAsset = availableAssets[0]?.asset;

          return (
            <section
              key={platform.id}
              className={`surface-card rounded-2xl p-6 sm:p-7 flex flex-col gap-6 transition-colors ${
                isDetected ? 'border-emerald-500/45' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] ${platform.accent}`}
                >
                  <platform.icon className="size-6" aria-hidden="true" />
                </div>

                {isDetected && (
                  <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    {copy.detectedBanner}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold text-white">{platform.name}</h2>
                <p className="text-sm leading-relaxed text-zinc-400">{platform.desc}</p>
                <p className="text-xs text-zinc-500">{platform.prereq}</p>
              </div>

              <div className="text-xs font-mono text-zinc-400">
                {release ? (
                  <span>
                    {copy.latestVersion} : {release.version}
                  </span>
                ) : (
                  <span className="text-zinc-500">{copy.unavailableVersion}</span>
                )}
              </div>

              <div className="flex flex-col gap-3 pt-1">
                {availableAssets.length > 0 ? (
                  availableAssets.map(({ ext, asset }) => (
                    <div key={ext} className="space-y-2">
                      <a
                        href={asset.browser_download_url}
                        onClick={() =>
                          sendTelemetry({
                            event: 'installer_download',
                            os: platform.id,
                            extension: ext,
                          })
                        }
                        className="flex min-h-12 items-center justify-between gap-3 rounded-xl bg-white px-5 py-3 text-sm font-bold text-neutral-950 transition hover:bg-zinc-200"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Download className="size-4" aria-hidden="true" />
                          <span>
                            {copy.downloadExt} {ext}
                          </span>
                        </span>
                        <span className="text-xs font-mono text-zinc-600">
                          {formatBytes(asset.size, copy.sizeUnit)}
                        </span>
                      </a>

                      {asset.digest && (
                        <div className="rounded-xl border border-white/10 bg-black/40 p-3 text-[11px] font-mono text-zinc-400 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-zinc-500">
                              {copy.sha256Label} ({ext})
                            </span>
                            <button
                              type="button"
                              aria-label={`${copy.copySha} (${ext})`}
                              onClick={() => void handleCopySha(asset.digest!)}
                              className="inline-flex shrink-0 items-center gap-1 text-blue-400 hover:text-blue-300 cursor-pointer"
                            >
                              {copiedSha === asset.digest ? (
                                <>
                                  <Check className="size-3" aria-hidden="true" />
                                  <span>{copy.copiedSha}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="size-3" aria-hidden="true" />
                                  <span>{copy.copySha}</span>
                                </>
                              )}
                            </button>
                          </div>
                          <code className="block break-all text-[10px] text-zinc-300 select-all">
                            {asset.digest}
                          </code>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <button
                    type="button"
                    disabled
                    className="flex min-h-12 items-center justify-center rounded-2xl bg-white/10 text-sm font-bold text-white/30 cursor-not-allowed"
                  >
                    {copy.notAvailable}
                  </button>
                )}

                {primaryAsset && (
                  <div className="pt-2">
                    <p className="text-[11px] text-zinc-500 mb-1">{copy.verifyCommandLabel}</p>
                    <code className="block overflow-x-auto whitespace-nowrap rounded-lg border border-white/8 bg-black/50 px-3 py-2 text-[11px] font-mono text-zinc-300 select-all scrollbar-subtle">
                      {platform.verifyCmd(primaryAsset.name)}
                    </code>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
