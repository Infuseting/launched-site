'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import SeasonalLogoDecoration from '@/components/seasonal/SeasonalLogoDecoration';
import {
  PixelHeartSvg,
  SeasonalBurstLayer,
  SeasonalEasterEgg,
  SeasonalFrostRim,
  SeasonalSpiderweb,
} from '@/components/seasonal/SeasonalAccents';
import { useLogoSeason } from '@/hooks/useLogoSeason';
import { useSeasonalBurst } from '@/hooks/useSeasonalBurst';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  ChevronUp,
  ExternalLink,
  Globe,
  Layers,
  MessageSquare,
  Play,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  Sliders,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import type { Dictionary } from '@/lib/i18n/types';
import type { LoaderKind, PublicSession } from '@/lib/public-sessions';

type ScreenView = 'main' | 'servers' | 'mods' | 'settings';

interface PreviewSessionItem {
  id: string;
  name: string;
  mc: string;
  loaderLabel: string;
  loaderBadge: string;
  subtitle: string;
}

const LOADER_BADGES: Record<LoaderKind, string> = {
  vanilla: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/20',
  fabric: 'bg-sky-500/20 text-sky-300 border-sky-500/20',
  forge: 'bg-amber-500/20 text-amber-300 border-amber-500/20',
  neoforge: 'bg-orange-500/20 text-orange-300 border-orange-500/20',
  quilt: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/20',
};

const LOADER_NAMES: Record<LoaderKind, string> = {
  vanilla: 'Vanilla',
  fabric: 'Fabric',
  forge: 'Forge',
  neoforge: 'NeoForge',
  quilt: 'Quilt',
};

const REAL_DEFAULT_SESSIONS: readonly PreviewSessionItem[] = [
  {
    id: 'chervonnoe',
    name: 'Chervonnoe',
    mc: '1.12.2',
    loaderLabel: 'Forge 14.23.5.2859',
    loaderBadge: LOADER_BADGES.forge,
    subtitle: 'Bienvenue sur Chervonnoe. Quel camp rejoindrez-vous ?',
  },
  {
    id: 'la-vallee-des-premiers-ages',
    name: 'La Vallée des Premiers âges',
    mc: '1.21.1',
    loaderLabel: 'NeoForge 21.1.219',
    loaderBadge: LOADER_BADGES.neoforge,
    subtitle: 'games001.infra.unxwares.cloud:40004',
  },
  {
    id: 'stolbovo-rp',
    name: 'Stolbovo RP',
    mc: '1.20.1',
    loaderLabel: 'Forge 47.4.0',
    loaderBadge: LOADER_BADGES.forge,
    subtitle: 'Bienvenue à Stolbovo, une ville perdue dans la Zone.',
  },
];

const OPTIONAL_MODS = [
  { id: 'shaders', name: 'Complementary Shaders', size: '3.2' },
  { id: 'voice', name: 'Simple Voice Chat', size: '4.8' },
  { id: 'dh', name: 'Distant Horizons', size: '9.4' },
  { id: 'sound', name: 'Sound Physics Remastered', size: '1.1' },
] as const;

export default function HeroLauncherPreview({
  copy,
  sizeUnit,
  publicSessions,
}: {
  copy: Dictionary['home']['preview'];
  sizeUnit: string;
  publicSessions?: PublicSession[];
}) {
  const reducedMotion = useReducedMotion();
  const season = useLogoSeason();
  const playBurst = useSeasonalBurst(season);
  const steveBurst = useSeasonalBurst(season);
  const settingsSteveBurst = useSeasonalBurst(season);
  const [view, setView] = useState<ScreenView>('main');
  const [sessionIndex, setSessionIndex] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showStatusPopover, setShowStatusPopover] = useState(false);
  const [enabledMods, setEnabledMods] = useState<Record<string, boolean>>({
    shaders: true,
    voice: true,
    dh: false,
    sound: false,
  });
  const [skinModel, setSkinModel] = useState<'classic' | 'slim'>('classic');
  const [maxRamGb, setMaxRamGb] = useState(4);
  const tabRefs = useRef<Partial<Record<ScreenView, HTMLButtonElement | null>>>({});

  const sessionsList = useMemo<readonly PreviewSessionItem[]>(() => {
    if (!publicSessions || publicSessions.length === 0) {
      return REAL_DEFAULT_SESSIONS;
    }
    return publicSessions.slice(0, 6).map((s) => {
      const loaderTitle = LOADER_NAMES[s.loader];
      return {
        id: s.slug,
        name: s.name,
        mc: s.minecraft,
        loaderLabel: s.loaderVersion ? `${loaderTitle} ${s.loaderVersion}` : loaderTitle,
        loaderBadge: LOADER_BADGES[s.loader],
        subtitle: s.hostname || s.welcome || 'launched.infuseting.fr',
      };
    });
  }, [publicSessions]);

  const safeIndex = sessionIndex < sessionsList.length ? sessionIndex : 0;
  const activeSession = sessionsList[safeIndex];

  useEffect(() => {
    if (!syncing) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => Math.min(100, prev + 16));
    }, 180);
    return () => window.clearInterval(interval);
  }, [syncing]);

  useEffect(() => {
    if (!syncing || progress < 100) return;
    const timer = window.setTimeout(() => {
      setSyncing(false);
      setProgress(0);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [syncing, progress]);

  const toggleMod = (id: string) => {
    setEnabledMods((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const viewTabs: { id: ScreenView; label: string }[] = [
    { id: 'main', label: copy.tabs.main },
    { id: 'servers', label: copy.tabs.servers },
    { id: 'mods', label: copy.tabs.mods },
    { id: 'settings', label: copy.tabs.settings },
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % viewTabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + viewTabs.length) % viewTabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = viewTabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextView = viewTabs[nextIdx].id;
      setView(nextView);
      tabRefs.current[nextView]?.focus();
    }
  };

  const tabId = (id: ScreenView) => `hero-preview-tab-${id}`;
  const panelId = (id: ScreenView) => `hero-preview-panel-${id}`;

  return (
    <div className="relative w-full space-y-3">
      {season === 'easter' && (
        <SeasonalEasterEgg variant="lavender" className="absolute -top-3 right-12 z-40" />
      )}
      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-neutral-950 shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
        {season === 'winter' && <SeasonalFrostRim variant="card" />}
        {/* Authentic Tauri TitleBar */}
        <div className="relative z-30 flex h-8 w-full items-center justify-between border-b border-white/5 bg-neutral-950/90 backdrop-blur-xl select-none">
          <div className="flex items-center gap-2 px-3">
            <span className="relative inline-flex size-4">
              <Image
                src="/logo-small.png"
                alt=""
                width={18}
                height={18}
                className="size-4 object-contain"
              />
              <SeasonalLogoDecoration />
            </span>
            <span className="text-[11px] font-black uppercase tracking-[0.18em] text-white/50">
              {copy.windowTitle}
            </span>
          </div>

          <div className="flex h-full items-center text-white/50" aria-hidden="true">
            <span className="flex h-8 w-9 items-center justify-center">
              <span className="h-[1px] w-2.5 bg-current" />
            </span>
            <span className="flex h-8 w-9 items-center justify-center">
              <span className="size-2.5 rounded-[1px] border border-current" />
            </span>
            <span className="flex h-8 w-9 items-center justify-center text-xs leading-none">×</span>
          </div>
        </div>

        {/* Desktop Viewport */}
        <div
          id={panelId(view)}
          role="tabpanel"
          aria-labelledby={tabId(view)}
          className="relative h-[400px] sm:h-[430px] w-full overflow-hidden bg-neutral-950 select-none"
        >
          {season === 'halloween' && (
            <SeasonalSpiderweb className="absolute top-0 right-0 z-30 size-12" />
          )}
          {/* MainScreen Immersive Background & Vignettes */}
          <div className="pointer-events-none absolute inset-0 z-0">
            <Image
              src="/default-bg.jpg"
              alt=""
              fill
              sizes="(min-width: 1024px) 620px, 100vw"
              className="object-cover brightness-75"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/45 to-neutral-950/80" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(10,10,10,0.75)_100%)]" />
          </div>

          {/* VIEW 1: Authentic MainScreen */}
          {view === 'main' && (
            <div className="relative z-10 flex h-full w-full flex-col justify-between">
              {/* TopBar: Left Minecraft Account capsule + Right Settings button */}
              <div className="flex items-center justify-between p-5 pt-4">
                <div
                  className="relative"
                  onMouseEnter={() => steveBurst.trigger('valentine', 'preview-steve', 3)}
                >
                  <button
                    type="button"
                    onClick={() => setView('settings')}
                    className="group relative flex items-center gap-3 rounded-2xl border border-white/10 bg-neutral-900/70 px-3 py-2 text-left backdrop-blur-2xl transition hover:border-white/20 hover:bg-neutral-800/80 cursor-pointer shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
                  >
                    <div className="flex size-9 items-center justify-center rounded-xl border border-white/10 bg-neutral-800">
                      <div
                        className="relative size-6 rounded-[3px] bg-amber-300 border border-black/30 overflow-hidden"
                        aria-hidden="true"
                      >
                        <div className="h-1.5 w-full bg-amber-950" />
                        <div className="mt-1 flex justify-between px-1">
                          <span className="h-1 w-1 bg-indigo-950" />
                          <span className="h-1 w-1 bg-indigo-950" />
                        </div>
                        <div className="mx-auto mt-0.5 h-1 w-2 bg-amber-800/80" />
                      </div>
                    </div>
                    <div className="pr-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold tracking-tight text-white group-hover:text-emerald-300 transition-colors">
                          Infuseting
                        </span>
                        <ShieldCheck
                          className="size-3.5 text-emerald-400 opacity-85"
                          aria-hidden="true"
                        />
                      </div>
                      <span className="block text-[9px] font-semibold uppercase tracking-wider text-white/40">
                        {copy.accountSubtitle}
                      </span>
                    </div>
                  </button>
                  {season === 'valentine' && (
                    <>
                      <PixelHeartSvg className="pointer-events-none absolute -top-1.5 -right-1.5 size-3.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
                      <SeasonalBurstLayer bursts={steveBurst.bursts} />
                    </>
                  )}
                </div>

                <button
                  type="button"
                  aria-label={copy.settingsTitle}
                  onClick={() => setView('settings')}
                  className="group flex size-10 items-center justify-center rounded-2xl border border-white/10 bg-neutral-900/70 text-white/75 backdrop-blur-2xl transition hover:border-white/20 hover:text-white cursor-pointer shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
                >
                  <Settings
                    className="size-4.5 transition-transform duration-500 group-hover:rotate-90"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Right vertical SocialLinks */}
              <div
                aria-hidden="true"
                className="absolute right-5 top-20 z-20 flex flex-col items-center gap-2"
              >
                <span className="flex size-9 items-center justify-center rounded-2xl border border-white/10 bg-neutral-900/70 text-white/70 backdrop-blur-2xl">
                  <MessageSquare className="size-4" />
                </span>
                <span className="flex size-9 items-center justify-center rounded-2xl border border-white/10 bg-neutral-900/70 text-white/70 backdrop-blur-2xl">
                  <Globe className="size-4" />
                </span>
                <span className="flex size-9 items-center justify-center rounded-2xl border border-white/10 bg-neutral-900/70 text-white/70 backdrop-blur-2xl">
                  <ExternalLink className="size-4" />
                </span>
              </div>

              {/* Center monumental LAUNCHED title */}
              <div className="pointer-events-none flex flex-1 items-center justify-center px-4">
                <span className="text-5xl sm:text-7xl font-black tracking-tighter text-white/50 drop-shadow-[0_25px_60px_rgba(0,0,0,0.8)]">
                  LAUNCHED
                </span>
              </div>

              {/* BottomBar: Session Pill + JOUER button */}
              <div className="relative z-20 flex flex-col items-center gap-3 px-5 pb-6">
                <div
                  className="relative"
                  onMouseEnter={() => setShowStatusPopover(true)}
                  onMouseLeave={() => setShowStatusPopover(false)}
                >
                  {showStatusPopover && (
                    <div className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 w-60 -translate-x-1/2 rounded-2xl border border-white/10 bg-neutral-900/95 p-3.5 text-white shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-2xl space-y-2.5">
                      <div>
                        <p className="mb-1 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-white/40">
                          <Server className="size-3" aria-hidden="true" />
                          <span>{copy.serverStatusTitle}</span>
                        </p>
                        <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-2.5 py-1.5 text-[11px]">
                          <span className="flex items-center gap-1.5 font-semibold">
                            <span className="size-2 rounded-full bg-emerald-400" />
                            {copy.onlineLabel}
                          </span>
                          <span className="flex items-center gap-1 font-mono text-white/60">
                            <Users className="size-3" aria-hidden="true" />
                            12/50
                          </span>
                        </div>
                      </div>
                      <div className="border-t border-white/5 pt-2 space-y-1 text-[10px] text-white/70">
                        <p className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-white/40">
                          <Shield className="size-3" aria-hidden="true" />
                          <span>{copy.mojangTitle}</span>
                        </p>
                        <div className="flex justify-between">
                          <span>Auth / Session / API</span>
                          <span className="text-emerald-400 font-mono">OK</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setView('servers')}
                    className="group flex items-center gap-2.5 rounded-2xl border border-white/10 bg-neutral-900/60 px-4 py-2 backdrop-blur-2xl transition hover:border-white/20 hover:bg-neutral-800/80 cursor-pointer shadow-lg"
                  >
                    <span className="size-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                    <span className="max-w-[200px] truncate text-xs sm:text-sm font-black tracking-tight text-white group-hover:text-emerald-300 transition-colors">
                      {activeSession.name}
                    </span>
                    <span className="h-3.5 w-px bg-white/10" aria-hidden="true" />
                    <span className="flex items-center gap-1 text-[11px] font-medium text-white/45 group-hover:text-white/75 transition-colors">
                      <Layers className="size-3.5" aria-hidden="true" />
                      <span>{copy.changeSession}</span>
                      <ChevronUp className="size-3" aria-hidden="true" />
                    </span>
                  </button>
                </div>

                {/* Hero Play / Syncing button */}
                <div
                  className="relative w-full max-w-[300px]"
                  onMouseEnter={() => playBurst.trigger('winter', 'preview-play', 4)}
                >
                  {season === 'winter' && <SeasonalBurstLayer bursts={playBurst.bursts} />}
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={() => {
                      setProgress(12);
                      setSyncing(true);
                    }}
                    className={`relative flex h-[54px] w-full items-center justify-center overflow-hidden rounded-2xl transition-all cursor-pointer disabled:cursor-default ${
                      syncing
                        ? 'border border-white/10 bg-neutral-900/90 px-5 shadow-2xl'
                        : 'border border-emerald-300/40 bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400 text-neutral-950 font-black shadow-[0_12px_40px_-8px_rgba(16,185,129,0.5)] hover:brightness-105 active:scale-[0.98]'
                    }`}
                  >
                    {syncing ? (
                      <div className="flex w-full flex-col justify-center gap-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-white">
                          <span className="truncate font-medium text-white/80">
                            {copy.syncingFile}
                          </span>
                          <span className="font-mono text-emerald-400 tabular-nums">
                            {Math.min(progress, 100)}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full border border-white/5 bg-neutral-800">
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                            animate={{ width: `${Math.max(4, Math.min(progress, 100))}%` }}
                            transition={{ duration: reducedMotion ? 0 : 0.15 }}
                          />
                        </div>
                      </div>
                    ) : (
                      <span className="flex items-center gap-2.5 text-lg font-black uppercase tracking-widest text-neutral-950">
                        <Play className="size-5 fill-current" aria-hidden="true" />
                        <span>{copy.playLabel}</span>
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: ServerSelectModal fidelity */}
          {view === 'servers' && (
            <div className="relative z-20 flex h-full flex-col bg-neutral-950/92 backdrop-blur-3xl">
              <header className="flex h-13 shrink-0 items-center justify-between border-b border-white/10 bg-black/40 px-4">
                <button
                  type="button"
                  onClick={() => setView('main')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/10 cursor-pointer"
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  <span>{copy.backToLauncher}</span>
                </button>
                <div className="flex items-center gap-2 text-xs font-black text-white">
                  <Server className="size-3.5 text-emerald-400" aria-hidden="true" />
                  <span>{copy.serversTitle}</span>
                </div>
              </header>

              <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 gap-3">
                {sessionsList.map((s, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <div
                      key={s.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                        isActive
                          ? 'border-emerald-500/50 bg-neutral-900/90 ring-1 ring-emerald-500/35'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSessionIndex(idx);
                          setSyncing(false);
                          setProgress(0);
                          setView('main');
                        }}
                        className="flex min-w-0 flex-1 flex-col items-start gap-1.5 text-left cursor-pointer"
                      >
                        <span
                          className={`text-sm font-black ${
                            isActive ? 'text-emerald-300' : 'text-white'
                          }`}
                        >
                          {s.name}
                        </span>
                        <p className="max-w-full truncate text-[11px] font-mono text-white/45">
                          {s.subtitle}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="rounded-md border border-white/5 bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold text-white/90">
                            MC {s.mc}
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${s.loaderBadge}`}
                          >
                            {s.loaderLabel}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          title={copy.optionalTitle}
                          aria-label={copy.optionalTitle}
                          onClick={() => setView('mods')}
                          className="rounded-xl border border-white/10 bg-white/5 p-2 text-white/65 transition hover:border-white/25 hover:text-white cursor-pointer"
                        >
                          <Settings className="size-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSessionIndex(idx);
                            setView('main');
                          }}
                          className={`rounded-xl px-3 py-1.5 text-[11px] font-bold cursor-pointer ${
                            isActive
                              ? 'bg-emerald-400 text-neutral-950 font-black'
                              : 'bg-white/10 text-white hover:bg-white hover:text-neutral-950'
                          }`}
                        >
                          {isActive ? copy.selectedBadge : copy.joinBadge}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW 3: OptionalModsModal fidelity */}
          {view === 'mods' && (
            <div className="relative z-20 flex h-full flex-col bg-neutral-950/92 backdrop-blur-3xl">
              <header className="flex h-13 shrink-0 items-center justify-between border-b border-white/10 bg-black/40 px-4">
                <button
                  type="button"
                  onClick={() => setView('main')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/10 cursor-pointer"
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  <span>{copy.backToLauncher}</span>
                </button>
                <div className="flex items-center gap-2 text-xs font-black text-white">
                  <SlidersHorizontal className="size-3.5 text-emerald-400" aria-hidden="true" />
                  <span>{copy.optionalTitle}</span>
                </div>
              </header>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                <p className="text-xs text-white/55">{copy.optionalSubtitle}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {OPTIONAL_MODS.map((mod) => {
                    const checked = Boolean(enabledMods[mod.id]);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => toggleMod(mod.id)}
                        aria-pressed={checked}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                          checked
                            ? 'border-emerald-500/45 bg-emerald-500/10 text-white'
                            : 'border-white/10 bg-white/[0.03] text-white/60 hover:border-white/25'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold">{mod.name}</p>
                          <p className="font-mono text-[10px] text-white/45">
                            {mod.size} {sizeUnit}
                          </p>
                        </div>
                        <span
                          className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${
                            checked
                              ? 'border-emerald-400 bg-emerald-500 text-neutral-950'
                              : 'border-white/20 bg-transparent'
                          }`}
                        >
                          {checked && <Check className="size-3.5 stroke-[3]" aria-hidden="true" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* VIEW 4: SettingsModal + SkinTab fidelity */}
          {view === 'settings' && (
            <div className="relative z-20 flex h-full flex-col bg-neutral-950/92 backdrop-blur-3xl">
              <header className="flex h-13 shrink-0 items-center justify-between border-b border-white/10 bg-black/40 px-4">
                <button
                  type="button"
                  onClick={() => setView('main')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/10 cursor-pointer"
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  <span>{copy.backToLauncher}</span>
                </button>
                <div className="flex items-center gap-2 text-xs font-black text-white">
                  <Sliders className="size-3.5 text-blue-400" aria-hidden="true" />
                  <span>{copy.settingsTitle}</span>
                </div>
              </header>

              <div className="flex-1 overflow-y-auto p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div
                    onClick={() =>
                      settingsSteveBurst.trigger('valentine', 'preview-steve-settings', 3)
                    }
                    className={`relative flex h-28 w-24 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border border-white/10 bg-neutral-900 ${
                      season === 'valentine' ? 'cursor-pointer' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {season === 'valentine' && (
                      <SeasonalBurstLayer bursts={settingsSteveBurst.bursts} />
                    )}
                    <div className="size-7 rounded-[2px] border border-white/20 bg-amber-300 relative">
                      <div className="h-2 w-full bg-amber-950" />
                      <div className="mt-1 flex justify-between px-1.5">
                        <span className="size-1 bg-indigo-950" />
                        <span className="size-1 bg-indigo-950" />
                      </div>
                    </div>
                    <div className="flex items-start gap-0.5">
                      <div
                        className={`${
                          skinModel === 'slim' ? 'w-2' : 'w-2.5'
                        } h-8 rounded-[2px] bg-blue-500 transition-all`}
                      />
                      <div className="h-8 w-7 rounded-[2px] bg-blue-600" />
                      <div
                        className={`${
                          skinModel === 'slim' ? 'w-2' : 'w-2.5'
                        } h-8 rounded-[2px] bg-blue-500 transition-all`}
                      />
                    </div>
                    <div className="flex gap-0.5">
                      <div className="h-7 w-3 rounded-[2px] bg-indigo-900" />
                      <div className="h-7 w-3 rounded-[2px] bg-indigo-900" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-bold text-white">Infuseting</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        aria-pressed={skinModel === 'classic'}
                        onClick={() => setSkinModel('classic')}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                          skinModel === 'classic'
                            ? 'bg-white text-neutral-950'
                            : 'border border-white/10 bg-white/5 text-white/75'
                        }`}
                      >
                        {copy.skinClassic}
                      </button>
                      <button
                        type="button"
                        aria-pressed={skinModel === 'slim'}
                        onClick={() => setSkinModel('slim')}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                          skinModel === 'slim'
                            ? 'bg-white text-neutral-950'
                            : 'border border-white/10 bg-white/5 text-white/75'
                        }`}
                      >
                        {copy.skinSlim}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white/80">{copy.ramLabel}</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {maxRamGb} {sizeUnit === 'MB' ? 'GB' : 'Go'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={16}
                    step={1}
                    aria-label={copy.ramLabel}
                    value={maxRamGb}
                    onChange={(e) => setMaxRamGb(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subtle view switcher underneath the authentic desktop frame */}
      <div
        role="tablist"
        aria-label={copy.windowTitle}
        className="flex flex-wrap items-center justify-center gap-1.5"
      >
        {viewTabs.map((item, idx) => {
          const isSelected = view === item.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[item.id] = el;
              }}
              id={tabId(item.id)}
              type="button"
              role="tab"
              tabIndex={isSelected ? 0 : -1}
              aria-selected={isSelected}
              aria-controls={panelId(item.id)}
              onClick={() => setView(item.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                isSelected
                  ? 'bg-white/12 text-white border border-white/20'
                  : 'text-zinc-400 hover:text-white border border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
