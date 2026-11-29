import Link from 'next/link';

export default function FrenchNotFound() {
  return (
    <main className="mx-auto flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <div className="max-w-md space-y-5">
        <p className="text-xs font-mono uppercase tracking-widest text-blue-400">404</p>
        <h1 className="text-3xl font-black tracking-tight text-white">Page introuvable</h1>
        <p className="text-sm leading-relaxed text-zinc-400">
          La ressource demandée n’existe pas ou n’est plus accessible publiquement.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full bg-white px-6 py-2.5 text-xs font-bold text-neutral-950 hover:bg-zinc-200 transition"
          >
            Retour à l&apos;accueil
          </Link>
          <Link
            href="/serveurs"
            className="inline-flex min-h-11 items-center rounded-full border border-white/15 bg-white/[0.04] px-6 py-2.5 text-xs font-semibold text-white hover:border-white/30 transition"
          >
            Serveurs publics
          </Link>
        </div>
      </div>
    </main>
  );
}
