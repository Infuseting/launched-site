'use client';

import { authFetch, errorMessage } from '@/lib/browser-auth';
import { useAppDialogs } from '@/components/AppDialogProvider';

import Image from 'next/image';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  Shield,
  ArrowLeft,
  RefreshCw,
  Users,
  Server,
  AlertCircle,
  HardDrive,
  Search,
  Check,
} from 'lucide-react';
import Brand from '@/components/Brand';

interface AdminUser {
  id: string;
  discordId: string;
  username: string;
  avatar: string | null;
  role: 'ADMIN' | 'CREATOR' | 'PLAYER';
  sessionLimit: number;
  ownedSessionsCount: number;
  diskQuotaBytes: number;
  sftpUsername: string | null;
  createdAt: string;
}

type RoleFilter = 'ALL' | 'ADMIN' | 'CREATOR' | 'PLAYER';

export default function AdminPage() {
  const { showMessage, confirmAction } = useAppDialogs();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [savedUserId, setSavedUserId] = useState<string | null>(null);

  const fetchUsers = useCallback(
    (signal?: AbortSignal) =>
      authFetch('/api/admin/users', { signal })
        .then(async (response) => {
          if (signal?.aborted) return;
          setError(null);
          if (response.status === 403) throw new Error('Accès réservé aux administrateurs');
          if (response.status === 401) {
            window.location.assign(new URL('/api/auth/discord/login', window.location.origin).href);
            return;
          }
          if (!response.ok) throw new Error('Erreur lors du chargement des utilisateurs');
          const data = await response.json();
          if (signal?.aborted) return;
          setUsers(data.users || []);
          setCurrentUserId(data.currentUserId ?? null);
        })
        .catch((error: unknown) => {
          if (!signal?.aborted) setError(errorMessage(error, 'Erreur serveur'));
        })
        .finally(() => {
          if (!signal?.aborted) setLoading(false);
        }),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchUsers(controller.signal);
    return () => controller.abort();
  }, [fetchUsers]);

  const handleUpdateUser = async (
    userId: string,
    updates: { sessionLimit?: number; diskQuotaBytes?: number; role?: string },
  ) => {
    try {
      const res = await authFetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...updates }),
      });
      if (res.ok) {
        await fetchUsers();
        setSavedUserId(userId);
        window.setTimeout(() => {
          setSavedUserId((prev) => (prev === userId ? null : prev));
        }, 2000);
      } else {
        const err = await res.json();
        await showMessage(err.error || 'Erreur lors de la mise à jour', 'Mise à jour impossible');
      }
    } catch (err) {
      await showMessage(
        errorMessage(err, 'Impossible de mettre à jour cet utilisateur'),
        'Mise à jour impossible',
      );
    }
  };

  const filteredUsers = useMemo(() => {
    const term = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (!term) return true;
      return (
        u.username.toLowerCase().includes(term) ||
        u.discordId.includes(term) ||
        (u.sftpUsername?.toLowerCase().includes(term) ?? false)
      );
    });
  }, [users, query, roleFilter]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="flex items-center gap-3 text-zinc-400 text-sm">
          <RefreshCw className="size-4 animate-spin text-blue-500" aria-hidden="true" />
          <span>Chargement du panel administrateur...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="surface-card max-w-md rounded-3xl p-8 space-y-4">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
            <AlertCircle className="size-6 text-zinc-300" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold">Accès refusé</h1>
          <p className="text-zinc-400 text-sm">{error}</p>
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center rounded-full bg-white/10 hover:bg-white/20 px-6 py-2.5 text-xs font-semibold text-white transition"
          >
            Retour au dashboard
          </Link>
        </div>
      </main>
    );
  }

  const totalSessions = users.reduce((acc, u) => acc + u.ownedSessionsCount, 0);
  const sftpAccountsCount = users.filter((u) => Boolean(u.sftpUsername)).length;
  const adminCount = users.filter((u) => u.role === 'ADMIN').length;
  const creatorCount = users.filter((u) => u.role === 'CREATOR').length;
  const playerCount = users.filter((u) => u.role === 'PLAYER').length;

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              aria-label="Retour au tableau de bord"
              className="rounded-full border border-white/10 bg-white/[0.03] p-2 text-zinc-300 hover:border-white/25 hover:text-white transition"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
            <Brand />
            <span className="text-zinc-600 font-mono">/</span>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-300">
              <Shield className="size-3.5" aria-hidden="true" />
              <h1>Administration</h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void fetchUsers()}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-white/25 hover:text-white transition cursor-pointer"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            <span>Actualiser</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 space-y-8">
        {/* Bento KPI Row */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="surface-card rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Utilisateurs inscrits</span>
              <Users className="size-4 text-blue-400" aria-hidden="true" />
            </div>
            <div className="text-2xl font-black text-white">{users.length}</div>
            <p className="text-[11px] font-mono text-zinc-500">
              {adminCount} admin · {creatorCount} créateur(s) · {playerCount} joueur(s)
            </p>
          </div>

          <div className="surface-card rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Total sessions créées</span>
              <Server className="size-4 text-emerald-400" aria-hidden="true" />
            </div>
            <div className="text-2xl font-black text-white">{totalSessions}</div>
            <p className="text-[11px] text-zinc-500">Instances configurées sur la plateforme</p>
          </div>

          <div className="surface-card rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Comptes SFTP provisionnés</span>
              <HardDrive className="size-4 text-emerald-400" aria-hidden="true" />
            </div>
            <div className="text-2xl font-black text-white">{sftpAccountsCount}</div>
            <p className="text-[11px] text-zinc-500">Identifiants créateurs actifs SFTPGo</p>
          </div>
        </section>

        {/* Search & Filter Toolbar */}
        <section className="surface-card rounded-2xl overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-white/10 p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-sm font-bold text-white">Comptes et quotas</h2>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-mono text-zinc-400">
                {filteredUsers.length} / {users.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <label htmlFor="admin-user-search" className="sr-only">
                  Filtrer les utilisateurs
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-500"
                  aria-hidden="true"
                />
                <input
                  id="admin-user-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Pseudo, ID Discord, SFTP..."
                  className="rounded-xl border border-white/12 bg-black/50 py-2 pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'ALL', label: 'Tous' },
                    { id: 'ADMIN', label: 'Admin' },
                    { id: 'CREATOR', label: 'Créateur' },
                    { id: 'PLAYER', label: 'Joueur' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={roleFilter === item.id}
                    onClick={() => setRoleFilter(item.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                      roleFilter === item.id
                        ? 'bg-blue-600 text-white'
                        : 'border border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] text-zinc-400 font-medium border-b border-white/10">
                <tr>
                  <th className="p-4">Utilisateur</th>
                  <th className="p-4">Rôle</th>
                  <th className="p-4">Sessions</th>
                  <th className="p-4">Stockage</th>
                  <th className="p-4">Compte SFTP</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.map((u) => {
                  const quotaGb = Math.round(u.diskQuotaBytes / 1024 ** 3);
                  const isCurrentUser = u.id === currentUserId;
                  const justSaved = savedUserId === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-white/[0.02] transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {u.avatar ? (
                            <Image
                              src={u.avatar}
                              alt=""
                              width={28}
                              height={28}
                              unoptimized
                              className="size-7 rounded-full border border-white/10"
                            />
                          ) : (
                            <div className="size-7 rounded-full bg-white/10" />
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-white">{u.username}</span>
                              {isCurrentUser && (
                                <span className="rounded-full bg-blue-500/20 border border-blue-500/30 px-2 py-0.5 text-[10px] font-mono text-blue-300">
                                  Vous
                                </span>
                              )}
                              {justSaved && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                  <Check className="size-3" aria-hidden="true" />
                                  Enregistré
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-zinc-500 font-mono">{u.discordId}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                            u.role === 'ADMIN'
                              ? 'bg-blue-500/10 text-blue-300 border-blue-500/25'
                              : u.role === 'PLAYER'
                                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                                : 'bg-white/5 text-zinc-300 border-white/10'
                          }`}
                        >
                          {u.role === 'ADMIN'
                            ? 'Administrateur'
                            : u.role === 'PLAYER'
                              ? 'Joueur'
                              : 'Créateur'}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="text-zinc-400 font-mono">{u.ownedSessionsCount} /</span>
                          <input
                            key={`${u.id}-limit-${u.sessionLimit}`}
                            type="number"
                            aria-label={`Quota de sessions de ${u.username}`}
                            min="0"
                            max="99"
                            defaultValue={u.sessionLimit}
                            onBlur={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (!isNaN(val) && val !== u.sessionLimit) {
                                void handleUpdateUser(u.id, { sessionLimit: val });
                              }
                            }}
                            className="w-14 rounded-lg border border-white/12 bg-black/50 px-2 py-1 text-center font-mono text-white focus:border-blue-500 focus:outline-none"
                          />
                          <span className="text-zinc-500">max</span>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <input
                            key={`${u.id}-quota-${quotaGb}`}
                            type="number"
                            aria-label={`Quota de stockage de ${u.username} en Go`}
                            min="1"
                            max="500"
                            defaultValue={quotaGb}
                            onBlur={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (!isNaN(val) && val !== quotaGb) {
                                void handleUpdateUser(u.id, { diskQuotaBytes: val * 1024 ** 3 });
                              }
                            }}
                            className="w-14 rounded-lg border border-white/12 bg-black/50 px-2 py-1 text-center font-mono text-white focus:border-blue-500 focus:outline-none"
                          />
                          <span className="text-zinc-500">Go</span>
                        </div>
                      </td>

                      <td className="p-4 font-mono text-zinc-400">
                        {u.sftpUsername ? (
                          <span className="text-zinc-300">{u.sftpUsername}</span>
                        ) : (
                          <span className="text-zinc-600">—</span>
                        )}
                      </td>

                      <td className="p-4 text-right">
                        {isCurrentUser ? (
                          <span className="text-[11px] text-zinc-500 italic px-2 py-1">
                            Compte actif
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={async () => {
                              const targetRole = u.role === 'ADMIN' ? 'CREATOR' : 'ADMIN';
                              const actionLabel =
                                targetRole === 'ADMIN'
                                  ? 'promouvoir en Administrateur'
                                  : 'rétrograder en Créateur';
                              if (
                                await confirmAction({
                                  title: 'Modifier les droits',
                                  message: `Voulez-vous ${actionLabel} « ${u.username} » ? ${targetRole === 'ADMIN' ? 'Ce compte aura accès à toutes les sessions et à tous leurs dossiers SFTP.' : 'Ce compte conservera uniquement les accès de ses propres sessions et collaborations.'}`,
                                  confirmLabel:
                                    targetRole === 'ADMIN' ? 'Promouvoir' : 'Rétrograder',
                                })
                              ) {
                                await handleUpdateUser(u.id, { role: targetRole });
                              }
                            }}
                            className={`rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                              u.role === 'ADMIN'
                                ? 'text-amber-300 border-amber-500/25 hover:bg-amber-500/10'
                                : 'text-blue-300 border-blue-500/25 hover:bg-blue-500/10'
                            }`}
                          >
                            {u.role === 'ADMIN' ? 'Rétrograder Créateur' : 'Promouvoir Admin'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
