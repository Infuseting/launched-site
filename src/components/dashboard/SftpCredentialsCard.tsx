import React from 'react';
import { Key, Copy, Check } from 'lucide-react';
import type { DashboardUser } from '@/types/dashboard';

interface SftpCredentialsCardProps {
  user: DashboardUser;
  showPassword: boolean;
  copiedKey: string | null;
  passwordSuccessToast: string | null;
  onCopyAll: () => void;
  onCopyText: (text: string, key: string) => void;
  onToggleShowPassword: () => void;
  onOpenPasswordModal: () => void;
  onDismissToast: () => void;
}

export const SftpCredentialsCard: React.FC<SftpCredentialsCardProps> = ({
  user,
  showPassword,
  copiedKey,
  passwordSuccessToast,
  onCopyAll,
  onCopyText,
  onToggleShowPassword,
  onOpenPasswordModal,
  onDismissToast,
}) => {
  const sftp = user.sftp;
  if (!sftp) return null;

  return (
    <section className="surface-card rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/10 text-blue-400">
            <Key className="size-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Identifiants SFTP</h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              Connectivité active
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCopyAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-white/25 transition cursor-pointer"
          >
            {copiedKey === 'all' ? (
              <Check className="size-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>Copier tout</span>
          </button>
          <button
            type="button"
            onClick={onOpenPasswordModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/25 bg-blue-500/10 px-3.5 py-2 text-xs font-semibold text-blue-300 hover:bg-blue-500/20 transition cursor-pointer"
            title="Modifier ou régénérer le mot de passe SFTP"
          >
            <Key className="size-3.5" aria-hidden="true" />
            <span>Modifier mot de passe</span>
          </button>
        </div>
      </div>

      {passwordSuccessToast && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-200"
        >
          <div className="flex items-center gap-2">
            <Check className="size-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>{passwordSuccessToast}</span>
          </div>
          <button
            type="button"
            aria-label="Fermer la notification"
            onClick={onDismissToast}
            className="ml-4 text-xs text-emerald-300 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 text-xs font-mono sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/8 bg-black/40 p-3.5">
          <div className="font-sans text-[11px] font-medium text-zinc-500">Hôte</div>
          <div className="mt-1 text-white select-all break-all">{sftp.host}</div>
        </div>
        <div className="rounded-xl border border-white/8 bg-black/40 p-3.5">
          <div className="font-sans text-[11px] font-medium text-zinc-500">Port</div>
          <div className="mt-1 text-white select-all">{sftp.port}</div>
        </div>
        <div className="rounded-xl border border-white/8 bg-black/40 p-3.5">
          <div className="font-sans text-[11px] font-medium text-zinc-500">Utilisateur</div>
          <div className="mt-1 text-white select-all break-all">{sftp.username}</div>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-black/40 p-3.5">
          <div className="min-w-0">
            <div className="font-sans text-[11px] font-medium text-zinc-500">Mot de passe</div>
            <div className="mt-1 truncate text-white select-all">
              {showPassword ? sftp.password : '••••••••'}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onCopyText(sftp.password, 'pwd')}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white transition cursor-pointer"
              title="Copier le mot de passe"
              aria-label="Copier le mot de passe"
            >
              {copiedKey === 'pwd' ? (
                <Check className="size-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onToggleShowPassword}
              className="rounded-lg bg-white/[0.06] px-2 py-1 font-sans text-[11px] text-zinc-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              {showPassword ? 'Masquer' : 'Voir'}
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-zinc-500">
        <span className="break-all">
          Format FileZilla :{' '}
          <span className="text-zinc-300 select-all">
            sftp://{sftp.username}@{sftp.host}:{sftp.port}
          </span>
        </span>
      </div>
    </section>
  );
};

export default SftpCredentialsCard;
