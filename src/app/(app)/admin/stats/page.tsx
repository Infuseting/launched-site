'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Download,
  Gamepad2,
  Globe,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Users,
} from 'lucide-react';
import AdminHeader from '@/components/admin/AdminHeader';
import {
  DonutBreakdownCard,
  FunnelCard,
  HorizontalBarsCard,
  TelemetryAreaChart,
} from '@/components/admin/TelemetryCharts';
import { authFetch, errorMessage } from '@/lib/browser-auth';
import type { AdminStatsResponse } from '@/lib/telemetry/stats-query';

const RANGE_OPTIONS = [7, 14, 30, 90] as const;

const OS_LABELS: Record<string, string> = {
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
  other: 'Autre',
};

const AUTH_MODE_LABELS: Record<string, string> = {
  discord: 'Discord connecté',
  guest: 'Mode invité',
};

const AUTH_TYPE_LABELS: Record<string, string> = {
  microsoft: 'Microsoft officiel',
  crack: 'Hors-ligne / Crack',
};

const LAUNCH_SOURCE_LABELS: Record<string, string> = {
  deep_link: 'Lien launched://',
  manual: 'Lancement manuel',
};

const ERROR_LABELS: Record<string, string> = {
  auth_discord: 'Auth Discord',
  auth_microsoft: 'Auth Microsoft',
  sync_network: 'Réseau / Sync',
  sync_disk: 'Disque / Permissions',
  install_java: 'Installation Java',
  install_loader: 'Installation Loader',
  launch_spawn: 'Démarrage JVM',
  update: 'Mise à jour',
  other: 'Autre',
};

export default function AdminStatsPage() {
  const [days, setDays] = useState<number>(30);
  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback((range: number, signal?: AbortSignal) => {
    return authFetch(`/api/admin/stats?days=${range}`, { signal })
      .then(async (response) => {
        if (signal?.aborted) return;
        setError(null);
        if (response.status === 403) throw new Error('Accès réservé aux administrateurs');
        if (response.status === 401) {
          window.location.assign(new URL('/api/auth/discord/login', window.location.origin).href);
          return;
        }
        if (!response.ok) throw new Error('Erreur lors du chargement des statistiques');
        const data = (await response.json()) as AdminStatsResponse;
        if (signal?.aborted) return;
        setStats(data);
      })
      .catch((err: unknown) => {
        if (!signal?.aborted) setError(errorMessage(err, 'Erreur serveur'));
      })
      .finally(() => {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      });
  }, []);

  const handleManualRefresh = () => {
    setRefreshing(true);
    void fetchStats(days);
  };

  const handleDaysChange = (opt: number) => {
    setRefreshing(true);
    setDays(opt);
  };

  useEffect(() => {
    const controller = new AbortController();
    void fetchStats(days, controller.signal);
    return () => controller.abort();
  }, [days, fetchStats]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="flex items-center gap-3 text-zinc-400 text-sm">
          <RefreshCw className="size-4 animate-spin text-blue-500" aria-hidden="true" />
          <span>Chargement de la télémétrie anonyme...</span>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="surface-card max-w-md rounded-3xl p-8 space-y-4">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
            <AlertCircle className="size-6 text-zinc-300" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold">Accès refusé</h1>
          <p className="text-zinc-400 text-sm">{error ?? 'Données indisponibles'}</p>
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

  const { totals, dailySeries, breakdowns } = stats;
  const maxSessionLaunches = Math.max(1, ...breakdowns.topSessions.map((s) => s.launches));

  return (
    <div className="flex flex-1 flex-col">
      <AdminHeader
        activeTab="stats"
        refreshing={refreshing}
        onRefresh={handleManualRefresh}
        rightSlot={
          <div
            role="group"
            aria-label="Période des statistiques"
            className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] p-1"
          >
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleDaysChange(opt)}
                className={`rounded-full px-2.5 py-1 text-xs font-mono font-semibold transition cursor-pointer ${
                  days === opt ? 'bg-white text-neutral-950' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {opt}j
              </button>
            ))}
          </div>
        }
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 space-y-8">
        {/* Hero Strip: Main Time-Series + Vital Signs */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
          <div className="lg:col-span-3">
            <TelemetryAreaChart
              data={dailySeries}
              title={`Activité globale (${days} derniers jours)`}
              subtitle="Compteurs journaliers anonymes (utilisateurs uniques dédupliqués en mémoire via sel HMAC rotatif)"
              series={[
                { key: 'launcherOpens', label: 'Ouvertures launcher', color: '#2563eb' },
                { key: 'launcherUniqueUsers', label: 'Utilisateurs uniques/j', color: '#f56e28' },
                { key: 'gameLaunches', label: 'Lancements jeu', color: '#10b981' },
                { key: 'webPageViews', label: 'Pages vues site', color: '#38bdf8' },
                { key: 'webUniqueVisitors', label: 'Visiteurs uniques/j', color: '#a78bfa' },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <div className="surface-card rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Pic DAU Launcher</span>
                <Users className="size-4 text-orange-400" aria-hidden="true" />
              </div>
              <div className="text-2xl font-black text-white tabular-nums">
                {totals.peakLauncherDau.toLocaleString('fr-FR')}
              </div>
              <p className="text-[11px] font-mono text-zinc-500 tabular-nums">
                {totals.launcherOpens.toLocaleString('fr-FR')} ouvertures totales
              </p>
            </div>

            <div className="surface-card rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Lancements Minecraft</span>
                <Gamepad2 className="size-4 text-emerald-400" aria-hidden="true" />
              </div>
              <div className="text-2xl font-black text-white tabular-nums">
                {totals.gameLaunches.toLocaleString('fr-FR')}
              </div>
              <p className="text-[11px] font-mono text-zinc-500 tabular-nums">
                Taux de crash : {totals.crashRatePct}% ({totals.gameExitsCrash})
              </p>
            </div>

            <div className="surface-card rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Succès synchronisation</span>
                <ShieldCheck className="size-4 text-blue-400" aria-hidden="true" />
              </div>
              <div className="text-2xl font-black text-white tabular-nums">
                {totals.syncSuccessRatePct}%
              </div>
              <p className="text-[11px] font-mono text-zinc-500 tabular-nums">
                {totals.syncSuccess.toLocaleString('fr-FR')} OK · {totals.syncFail} échec(s)
              </p>
            </div>

            <div className="surface-card rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Site & Téléchargements</span>
                <Download className="size-4 text-sky-400" aria-hidden="true" />
              </div>
              <div className="text-2xl font-black text-white tabular-nums">
                {totals.installerDownloads.toLocaleString('fr-FR')}
              </div>
              <p className="text-[11px] font-mono text-zinc-500 tabular-nums">
                {totals.webPageViews.toLocaleString('fr-FR')} vues · pic {totals.peakWebDau}/j
              </p>
            </div>
          </div>
        </div>

        {/* Reliability & Downloads Trend */}
        <TelemetryAreaChart
          data={dailySeries}
          title="Fiabilité & Téléchargements"
          subtitle="Évolution quotidienne des téléchargements d'installeurs, crashs et échecs de sync"
          series={[
            { key: 'installerDownloads', label: 'Téléchargements', color: '#38bdf8' },
            { key: 'syncFail', label: 'Échecs sync', color: '#eab308' },
            { key: 'gameExitsCrash', label: 'Crashs jeu', color: '#f87171' },
          ]}
        />

        {/* Top Sessions + Web Launch Funnel */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <section className="surface-card rounded-2xl p-5 lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Rocket className="size-4 text-orange-400" aria-hidden="true" />
                <h2 className="text-sm font-bold text-white">Sessions les plus lancées</h2>
              </div>
              <span className="text-[11px] font-mono text-zinc-500">
                Top {breakdowns.topSessions.length}
              </span>
            </div>

            {breakdowns.topSessions.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-500">
                Aucun lancement enregistré sur cette période.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-400 font-medium">
                      <th className="pb-2.5 pr-4">Session</th>
                      <th className="pb-2.5 pr-4">Version / Loader</th>
                      <th className="pb-2.5 pr-4 text-right">Lancements</th>
                      <th className="pb-2.5 text-right">Joueurs uniques (somme/j)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {breakdowns.topSessions.map((s) => {
                      const pct = Math.round((s.launches / maxSessionLaunches) * 100);
                      return (
                        <tr key={s.sessionSlug} className="hover:bg-white/[0.02]">
                          <td className="py-2.5 pr-4 font-mono text-white">
                            <div className="space-y-1">
                              <span>{s.sessionSlug}</span>
                              <div className="h-1 w-32 overflow-hidden rounded-full bg-white/[0.06]">
                                <div
                                  className="h-full rounded-full bg-orange-400"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 pr-4 font-mono text-zinc-400">
                            {s.mcVersion} · {s.loader}
                          </td>
                          <td className="py-2.5 pr-4 text-right font-mono font-bold text-white tabular-nums">
                            {s.launches.toLocaleString('fr-FR')}
                          </td>
                          <td className="py-2.5 text-right font-mono text-zinc-300 tabular-nums">
                            {s.uniquePlayersSum.toLocaleString('fr-FR')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <FunnelCard
            visit={breakdowns.launchFunnel.visit}
            openLauncher={breakdowns.launchFunnel.open_launcher}
            downloadClick={breakdowns.launchFunnel.download_click}
          />
        </div>

        {/* Section: Launcher Environment */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
            <Activity className="size-4 text-blue-400" aria-hidden="true" />
            <h2>Environnement & Launcher</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <DonutBreakdownCard
              title="Systèmes d'exploitation"
              items={breakdowns.os}
              labelMap={OS_LABELS}
            />
            <DonutBreakdownCard title="Architectures CPU" items={breakdowns.arch} />
            <DonutBreakdownCard
              title="Connexion Discord vs Invité"
              items={breakdowns.authModes}
              labelMap={AUTH_MODE_LABELS}
            />
            <HorizontalBarsCard
              title="Mémoire RAM détectée"
              items={breakdowns.ramBuckets}
              accentColor="#10b981"
            />
            <HorizontalBarsCard
              title="Versions du launcher"
              items={breakdowns.launcherVersions}
              accentColor="#2563eb"
            />
            <DonutBreakdownCard title="Discord Rich Presence" items={breakdowns.discordRpc} />
          </div>
        </section>

        {/* Section: Minecraft & Gameplay */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
            <Gamepad2 className="size-4 text-emerald-400" aria-hidden="true" />
            <h2>Minecraft & Sessions de jeu</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <DonutBreakdownCard title="Mod Loaders" items={breakdowns.loaders} />
            <HorizontalBarsCard
              title="Versions Minecraft"
              items={breakdowns.mcVersions}
              accentColor="#10b981"
            />
            <DonutBreakdownCard
              title="Comptes joueur (MS vs Crack)"
              items={breakdowns.authTypes}
              labelMap={AUTH_TYPE_LABELS}
            />
            <DonutBreakdownCard
              title="Source de lancement"
              items={breakdowns.launchSources}
              labelMap={LAUNCH_SOURCE_LABELS}
            />
            <HorizontalBarsCard
              title="Durée des parties"
              items={breakdowns.playDurations}
              accentColor="#a78bfa"
            />
            <DonutBreakdownCard
              title="Fins de partie (Normal vs Crash)"
              items={breakdowns.exitStatuses}
            />
          </div>
        </section>

        {/* Section: Sync, Errors & Web */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
            <AlertTriangle className="size-4 text-amber-400" aria-hidden="true" />
            <h2>Synchronisation, Erreurs & Site Web</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <DonutBreakdownCard
              title="Résultats de synchronisation"
              items={breakdowns.syncOutcomes}
            />
            <HorizontalBarsCard
              title="Durée de synchronisation"
              items={breakdowns.syncDurations}
              accentColor="#38bdf8"
            />
            <HorizontalBarsCard
              title="Volume téléchargé en sync"
              items={breakdowns.syncBytes}
              accentColor="#f56e28"
            />
            <HorizontalBarsCard
              title={`Erreurs catégorisées (${totals.totalErrors})`}
              items={breakdowns.errors}
              labelMap={ERROR_LABELS}
              accentColor="#f87171"
            />
            <HorizontalBarsCard
              title="Pages les plus visitées"
              items={breakdowns.webRoutes}
              accentColor="#38bdf8"
            />
            <div className="grid grid-cols-1 gap-4">
              <DonutBreakdownCard
                title="Langues du site"
                items={breakdowns.webLocales}
                labelMap={{ fr: 'Français', en: 'English' }}
              />
              <HorizontalBarsCard
                title="Installeurs téléchargés (format)"
                items={breakdowns.downloadsByExt}
                accentColor="#f56e28"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <DonutBreakdownCard
              title="Téléchargements par OS"
              items={breakdowns.downloadsByOs}
              labelMap={OS_LABELS}
            />
            <div className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Globe className="size-4 text-blue-400" aria-hidden="true" />
                <span>Garanties d&apos;anonymat</span>
              </div>
              <p className="text-xs leading-relaxed text-zinc-400">
                Toutes les métriques affichées ici sont des agrégats journaliers sans cookie, sans
                identifiant persistant et sans conservation d&apos;adresse IP. La déduplication des
                utilisateurs uniques par jour repose sur un sel HMAC-SHA256 éphémère en mémoire
                renouvelé chaque jour à 00:00 UTC.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
