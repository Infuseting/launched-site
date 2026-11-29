import React from 'react';
import { Edit3, Users, Trash2, Play, Link as LinkIcon, Globe, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatLoaderLabel, resolveLoader } from '@/lib/public-sessions';
import type { SessionData } from '@/types/dashboard';

interface SessionCardProps {
  session: SessionData;
  onEdit: (session: SessionData) => void;
  onOpenCollaborators: (session: SessionData) => void;
  onDelete: (session: SessionData) => void;
}

export const SessionCard: React.FC<SessionCardProps> = ({
  session,
  onEdit,
  onOpenCollaborators,
  onDelete,
}) => {
  const isOwner = session.myRole === 'OWNER';
  const isAdmin = session.myRole === 'ADMIN';
  const canManage = isOwner || isAdmin;
  const resolvedLoader = resolveLoader(session);
  const loader = formatLoaderLabel(resolvedLoader.loader, resolvedLoader.loaderVersion);

  return (
    <article className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-white/20 transition-colors">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="max-w-full break-words font-bold text-white text-lg">
                {session.name}
              </h3>

              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                  session.publicAccess
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                }`}
              >
                {session.publicAccess ? (
                  <Globe className="size-3" aria-hidden="true" />
                ) : (
                  <LockKeyhole className="size-3" aria-hidden="true" />
                )}
                <span>{session.publicAccess ? 'Public' : 'Privé'}</span>
              </span>

              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  isOwner
                    ? 'bg-white/5 text-zinc-300 border-white/10'
                    : 'bg-blue-500/10 text-blue-300 border-blue-500/25'
                }`}
              >
                {isAdmin ? 'Administrateur' : isOwner ? 'Propriétaire' : 'Collaborateur'}
              </span>
            </div>

            <div className="break-all text-xs text-zinc-500 font-mono">SFTP : /{session.slug}/</div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(session)}
              title="Modifier"
              aria-label={`Modifier : ${session.name}`}
              className="rounded-xl p-2 text-zinc-400 hover:bg-white/5 hover:text-white transition cursor-pointer"
            >
              <Edit3 className="size-4" aria-hidden="true" />
            </button>

            {canManage && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenCollaborators(session)}
                  title="Collaborateurs"
                  aria-label={`Collaborateurs : ${session.name}`}
                  className="relative rounded-xl p-2 text-zinc-400 hover:bg-white/5 hover:text-white transition cursor-pointer"
                >
                  <Users className="size-4" aria-hidden="true" />
                  {session.members.length > 1 && (
                    <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white">
                      {session.members.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(session)}
                  title="Supprimer"
                  aria-label={`Supprimer : ${session.name}`}
                  className="rounded-xl p-2 text-zinc-400 hover:bg-red-500/10 hover:text-red-400 transition cursor-pointer"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-zinc-200">
            {session.minecraft} · {loader}
          </span>
          {session.crack && (
            <span className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1 text-zinc-400">
              Offline / Crack
            </span>
          )}
          {session.hostname && (
            <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-zinc-400">
              {session.hostname}
            </span>
          )}
        </div>

        {session.welcome && (
          <p className="line-clamp-2 text-xs leading-relaxed text-zinc-400 italic">
            &quot;{session.welcome}&quot;
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-[11px] text-zinc-500 font-mono">
        <span className="break-all">
          Sync : {session.syncDir} · RAM : {session.jvmArg}
        </span>

        <div className="flex flex-wrap items-center gap-2 font-sans">
          <Button asChild size="sm" variant="ghost">
            <a
              href={`/launch/${encodeURIComponent(session.slug)}`}
              title="Lien web partageable pour ouvrir cette session dans Launched"
            >
              <LinkIcon data-icon="inline-start" aria-hidden="true" />
              Lien web
            </a>
          </Button>
          <a
            href={`launched://session/${encodeURIComponent(session.slug)}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-3 py-1.5 text-xs font-bold text-neutral-950 transition hover:brightness-105"
            title="Lancer cette session dans Launched"
          >
            <Play className="size-3 fill-current" aria-hidden="true" />
            Lancer
          </a>
        </div>
      </div>
    </article>
  );
};

export default SessionCard;
