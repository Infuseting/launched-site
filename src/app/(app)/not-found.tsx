import Link from 'next/link';

export default function AppNotFound() {
  return (
    <main className="mx-auto flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <div className="max-w-md space-y-5">
        <p className="text-xs font-mono uppercase tracking-widest text-blue-400">404</p>
        <h1 className="text-2xl font-black tracking-tight text-white">Ressource introuvable</h1>
        <p className="text-sm leading-relaxed text-zinc-400">
          Cette session ou page est introuvable.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full bg-white px-6 py-2.5 text-xs font-bold text-neutral-950 hover:bg-zinc-200 transition"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    </main>
  );
}
