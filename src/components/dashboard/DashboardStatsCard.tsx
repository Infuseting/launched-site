import React from 'react';
import { HardDrive, Layers, Plus, ShieldCheck } from 'lucide-react';
import type { DashboardUser } from '@/types/dashboard';

interface DashboardStatsCardProps {
  user: DashboardUser;
  canCreateSession: boolean;
  quotaGb: string;
  onOpenCreate: () => void;
}

export const DashboardStatsCard: React.FC<DashboardStatsCardProps> = ({
  user,
  canCreateSession,
  quotaGb,
  onOpenCreate,
}) => {
  const isAdmin = user.role === 'ADMIN';
  const sessionProgress =
    !isAdmin && user.sessionLimit > 0
      ? Math.min(100, Math.round((user.ownedSessionsCount / user.sessionLimit) * 100))
      : 100;

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {isAdmin ? 'Toutes les sessions' : 'Vos Sessions'}
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Configurez vos modpacks, gérez vos accès Discord et publiez vos fichiers SFTP.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreate}
          disabled={!canCreateSession}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition ${
            canCreateSession
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 cursor-pointer'
              : 'bg-white/5 text-zinc-500 border border-white/10 cursor-not-allowed'
          }`}
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Nouvelle session</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="surface-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Sessions</span>
            <Layers className="size-4 text-blue-400" aria-hidden="true" />
          </div>
          <div className="text-2xl font-black text-white">
            {isAdmin
              ? `${user.accessibleSessionsCount} · sans limite`
              : `${user.ownedSessionsCount} / ${user.sessionLimit}`}
          </div>
          {!isAdmin && user.sessionLimit > 0 && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-blue-500 transition-all"
                style={{ width: `${sessionProgress}%` }}
              />
            </div>
          )}
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Stockage SFTP</span>
            <HardDrive className="size-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="text-2xl font-black text-white">
            {isAdmin ? 'Illimité' : `${quotaGb} Go`}
          </div>
          <p className="text-[11px] text-zinc-500">
            {isAdmin ? 'Tous les dossiers SFTP montés' : 'Quota alloué à vos instances'}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Statut créateur</span>
            <ShieldCheck className="size-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div>
            {isAdmin || user.sessionLimit > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                Quota actif
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
                En attente d&apos;activation
              </span>
            )}
          </div>
          <p className="text-[11px] text-zinc-500">
            {user.accessibleSessionsCount} session(s) accessible(s) au total
          </p>
        </div>
      </div>

      {!isAdmin && user.sessionLimit === 0 && (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-xs text-amber-200">
          Votre compte n&apos;a pas encore de quota de création de sessions. Contactez un
          administrateur sur Discord pour l&apos;activer (vous pouvez déjà collaborer sur les
          sessions où vous êtes invité).
        </div>
      )}
    </section>
  );
};

export default DashboardStatsCard;
