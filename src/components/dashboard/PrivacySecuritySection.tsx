import Link from 'next/link';
import { Download, Laptop, Shield, Trash2 } from 'lucide-react';
import type { LauncherTokenInfo } from '@/types/dashboard';

interface PrivacySecuritySectionProps {
  tokens: LauncherTokenInfo[];
  tokensLoading: boolean;
  revokingTokenId: string | null;
  exportingData: boolean;
  onRevokeToken: (id: string) => void;
  onRevokeAllTokens: () => void;
  onExportData: () => void;
  onOpenDeleteAccount: () => void;
}

function formatFrDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function PrivacySecuritySection({
  tokens,
  tokensLoading,
  revokingTokenId,
  exportingData,
  onRevokeToken,
  onRevokeAllTokens,
  onExportData,
  onOpenDeleteAccount,
}: PrivacySecuritySectionProps) {
  return (
    <section
      aria-labelledby="rgpd-section-title"
      className="surface-card rounded-2xl p-6 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/25 text-blue-400">
            <Shield className="size-4" aria-hidden="true" />
          </div>
          <div>
            <h2 id="rgpd-section-title" className="text-sm font-bold text-white">
              Confidentialité, appareils & RGPD
            </h2>
            <p className="text-xs text-zinc-400">
              Gérez vos sessions launcher actives, exportez vos données ou supprimez votre compte.
            </p>
          </div>
        </div>

        <Link
          href="/confidentialite"
          className="text-xs font-medium text-blue-400 hover:text-blue-300 hover:underline"
        >
          Politique de confidentialité
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Active Launcher Tokens */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
              <Laptop className="size-3.5 text-emerald-400" aria-hidden="true" />
              <span>Appareils launcher connectés ({tokens.length})</span>
            </h3>
            {tokens.length > 0 && (
              <button
                type="button"
                disabled={revokingTokenId === 'all'}
                onClick={onRevokeAllTokens}
                className="text-[11px] font-medium text-zinc-400 hover:text-red-400 transition cursor-pointer disabled:opacity-50"
              >
                Tout déconnecter
              </button>
            )}
          </div>

          {tokensLoading ? (
            <p className="text-xs text-zinc-500">Chargement des appareils...</p>
          ) : tokens.length === 0 ? (
            <div className="rounded-xl border border-white/8 bg-black/30 p-4 text-xs text-zinc-400">
              Aucun launcher desktop connecté actuellement via Discord.
            </div>
          ) : (
            <ul className="space-y-2">
              {tokens.map((token) => (
                <li
                  key={token.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-black/30 px-4 py-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-emerald-400" aria-hidden="true" />
                      <span className="font-semibold text-white">Session desktop active</span>
                    </div>
                    <p className="text-[11px] font-mono text-zinc-500">
                      Créée le {formatFrDate(token.createdAt)} · Expire le{' '}
                      {formatFrDate(token.expiresAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={revokingTokenId === token.id || revokingTokenId === 'all'}
                    onClick={() => onRevokeToken(token.id)}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-zinc-300 hover:border-red-500/40 hover:text-red-300 transition cursor-pointer disabled:opacity-50"
                  >
                    Révoquer
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* RGPD Export & Deletion */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="rounded-xl border border-white/8 bg-black/30 p-4 space-y-2.5">
            <p className="text-xs font-semibold text-white">Portabilité des données (Art. 15/20)</p>
            <p className="text-xs leading-relaxed text-zinc-400">
              Téléchargez une copie JSON de votre profil Discord, de vos sessions et de vos jetons
              actifs.
            </p>
            <button
              type="button"
              disabled={exportingData}
              onClick={onExportData}
              className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.1] transition cursor-pointer disabled:opacity-50"
            >
              <Download className="size-3.5 text-blue-400" aria-hidden="true" />
              <span>{exportingData ? 'Préparation...' : 'Exporter mes données (JSON)'}</span>
            </button>
          </div>

          <div className="rounded-xl border border-red-500/20 bg-red-500/[0.04] p-4 space-y-2.5">
            <p className="text-xs font-semibold text-red-300">
              Droit à l&apos;effacement (Art. 17)
            </p>
            <p className="text-xs leading-relaxed text-zinc-400">
              Supprimez définitivement votre compte et votre accès SFTPGo.
            </p>
            <button
              type="button"
              onClick={onOpenDeleteAccount}
              className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20 transition cursor-pointer"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              <span>Supprimer mon compte</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
