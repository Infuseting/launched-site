'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Download, Play, Rocket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sendTelemetry } from '@/lib/telemetry/client';

export default function LaunchSession({ slug }: { slug: string }) {
  const deepLink = `launched://session/${encodeURIComponent(slug)}`;

  useEffect(() => {
    sendTelemetry({ event: 'launch_funnel', sessionSlug: slug, step: 'visit' });
    // Keep the page available if the browser blocks automatic protocol opening.
    window.location.href = deepLink;
  }, [deepLink, slug]);

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <section className="surface-card flex w-full max-w-lg flex-col gap-6 rounded-3xl p-6 sm:p-10">
        <div className="flex flex-col gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Rocket className="size-3.5" aria-hidden="true" />
            <span>LAUNCHED</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">Ouvrir votre session</h1>
          <p className="break-words rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-xs text-blue-300">
            launched://session/{slug}
          </p>
          <p className="text-sm leading-relaxed text-zinc-400">
            Autorisez votre navigateur à ouvrir Launched. Si rien ne se passe, utilisez le bouton
            ci-dessous.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <a
            href={deepLink}
            onClick={() =>
              sendTelemetry({ event: 'launch_funnel', sessionSlug: slug, step: 'open_launcher' })
            }
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-6 text-sm font-black text-neutral-950 transition hover:brightness-105"
          >
            <Play className="size-4 fill-current" aria-hidden="true" />
            <span>Ouvrir dans Launched</span>
          </a>

          <Button asChild size="lg" variant="outline" className="min-h-12 rounded-full">
            <Link
              href="/downloads"
              onClick={() =>
                sendTelemetry({ event: 'launch_funnel', sessionSlug: slug, step: 'download_click' })
              }
            >
              <Download data-icon="inline-start" aria-hidden="true" />
              Télécharger Launched
            </Link>
          </Button>
        </div>

        <p className="text-xs leading-relaxed text-zinc-500">
          Déjà installé ? Ouvrez Launched une fois, puis réessayez. Les sessions privées nécessitent
          toujours un compte Discord autorisé dans le launcher.
        </p>
      </section>
    </main>
  );
}
