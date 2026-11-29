'use client';

import { useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { DashboardModal, DashboardModalHeader } from './DashboardModal';
import type { OwnedSessionSummary, SessionData } from '@/types/dashboard';

interface DeleteAccountModalProps {
  isOpen: boolean;
  username: string;
  ownedSessions: SessionData[];
  conflictSessions: OwnedSessionSummary[] | null;
  deleting: boolean;
  error: string | null;
  onConfirm: (params: { confirmUsername: string; deleteOwnedSessions: boolean }) => Promise<void>;
  onClose: () => void;
}

export function DeleteAccountModal({
  isOpen,
  username,
  ownedSessions,
  conflictSessions,
  deleting,
  error,
  onConfirm,
  onClose,
}: DeleteAccountModalProps) {
  const [confirmInput, setConfirmInput] = useState('');
  const [ackOwnedDelete, setAckOwnedDelete] = useState(false);

  if (!isOpen) return null;

  const hasOwned = ownedSessions.length > 0 || (conflictSessions?.length ?? 0) > 0;
  const displayOwned =
    conflictSessions ??
    ownedSessions.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      collaboratorsCount: Math.max(0, s.members.length - 1),
    }));

  const canSubmit = !deleting && confirmInput.trim() === username && (!hasOwned || ackOwnedDelete);

  return (
    <DashboardModal
      open={isOpen}
      onClose={() => {
        if (!deleting) onClose();
      }}
      className="w-full max-w-md rounded-2xl border border-red-500/25 bg-[#0a0b10] p-6 text-xs text-white shadow-2xl space-y-5"
    >
      <DashboardModalHeader
        title="Supprimer mon compte"
        icon={<AlertTriangle className="size-4 text-red-400" aria-hidden="true" />}
        onClose={() => {
          if (!deleting) onClose();
        }}
      />

      <p className="text-zinc-300 leading-relaxed">
        Cette action supprime définitivement votre compte Launched, vos jetons launcher, vos accès
        aux sessions privées et votre compte SFTP associé. Elle est irréversible.
      </p>

      {hasOwned && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 space-y-2.5">
          <p className="font-semibold text-amber-200">
            Vous êtes propriétaire de {displayOwned.length} session(s) :
          </p>
          <ul className="space-y-1 text-[11px] text-amber-100/90 list-disc pl-4">
            {displayOwned.map((session) => (
              <li key={session.id}>
                <span className="font-semibold">{session.name}</span>
                {session.collaboratorsCount > 0 &&
                  ` (${session.collaboratorsCount} collaborateur(s))`}
              </li>
            ))}
          </ul>
          <label className="flex items-start gap-2 pt-1 text-[11px] text-amber-100 cursor-pointer">
            <input
              type="checkbox"
              checked={ackOwnedDelete}
              onChange={(e) => setAckOwnedDelete(e.target.checked)}
              className="mt-0.5 size-4 accent-red-500 cursor-pointer"
            />
            <span>
              Je confirme vouloir supprimer définitivement ces sessions et leurs fichiers SFTP (ou
              je préfère d&apos;abord les transférer).
            </span>
          </label>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit) {
            void onConfirm({
              confirmUsername: confirmInput.trim(),
              deleteOwnedSessions: hasOwned && ackOwnedDelete,
            });
          }
        }}
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="delete-confirm-username"
            className="block text-zinc-400 font-medium mb-1.5"
          >
            Saisissez <span className="font-mono text-white">{username}</span> pour confirmer
          </label>
          <input
            id="delete-confirm-username"
            type="text"
            autoComplete="off"
            value={confirmInput}
            onChange={(e) => setConfirmInput(e.target.value)}
            placeholder={username}
            className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 font-mono text-white focus:border-red-500 focus:outline-none"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-red-300"
          >
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-white/10 pt-3">
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="px-4 py-2 text-zinc-400 hover:text-white transition cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 font-semibold text-white transition hover:bg-red-500 disabled:opacity-40 cursor-pointer"
          >
            {deleting && <RefreshCw className="size-3.5 animate-spin" aria-hidden="true" />}
            <span>Supprimer définitivement</span>
          </button>
        </div>
      </form>
    </DashboardModal>
  );
}
