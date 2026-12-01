'use client';

import type { CSSProperties } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { useSeasonalBurst, type SeasonalBurstEntry } from '@/hooks/useSeasonalBurst';
import { useLogoSeason } from '@/hooks/useLogoSeason';
import { isPointNearRect, type BurstKind } from '@/lib/seasonal-effects';
import styles from './seasonal.module.css';

export function SnowflakeSvg({
  color = 'currentColor',
  className = 'size-3',
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 1.5v13M2.4 4.75l11.2 6.5M13.6 4.75l-11.2 6.5M6.3 2.8L8 4.4l1.7-1.6M6.3 13.2L8 11.6l1.7 1.6"
        stroke={color}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PixelHeartSvg({
  color = '#fb7185',
  className = 'size-3',
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 9 8"
      fill="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M1 1h2v1h1v1h1V2h1V1h2v1h1v2H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V2h1V1z"
        fill={color}
      />
      <rect x="2" y="2" width="1" height="1" fill="#ffe4e6" />
    </svg>
  );
}

function ConfettiDotSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 10 10" fill="none" className="size-2.5" aria-hidden="true">
      <rect x="2" y="1" width="6" height="4" rx="1.5" fill={color} />
      <circle cx="5" cy="7.5" r="1.4" fill={color} opacity="0.8" />
    </svg>
  );
}

function renderBurstGraphic(kind: BurstKind, color: string) {
  if (kind === 'winter') return <SnowflakeSvg color={color} className="size-3" />;
  if (kind === 'valentine') return <PixelHeartSvg color={color} className="size-3" />;
  return <ConfettiDotSvg color={color} />;
}

export function SeasonalBurstLayer({ bursts }: { bursts: SeasonalBurstEntry[] }) {
  if (bursts.length === 0) return null;

  return (
    <span className={styles.burstLayer} aria-hidden="true">
      {bursts.map((entry) =>
        entry.particles.map((p) => {
          const particleStyle = {
            '--dx': `${p.dx}px`,
            '--dy': `${p.dy}px`,
            '--rot': `${p.rotate}deg`,
            '--sc': String(p.scale),
            '--delay': `${p.delayMs}ms`,
          } as CSSProperties;

          return (
            <span
              key={`${entry.id}-${p.id}`}
              className={styles.burstParticle}
              style={particleStyle}
            >
              {renderBurstGraphic(entry.kind, p.color)}
            </span>
          );
        }),
      )}
    </span>
  );
}

export function SeasonalFrostRim({ variant = 'card' }: { variant?: 'card' | 'footer' }) {
  const gradId = useId();
  if (variant === 'footer') {
    return (
      <svg
        viewBox="0 0 400 18"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -top-px left-0 h-4 w-full opacity-70"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.1" />
            <stop offset="25%" stopColor="#e0f2fe" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#7dd3fc" stopOpacity="0.25" />
            <stop offset="85%" stopColor="#e0f2fe" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <path
          d="M0 1h400v2.5c-18 4-28 0-42 3-14 3-21 9-26 2-5 4-16 1-30 1-16 0-22 6-29 1-9 3-24-2-42 1-14 2-20 8-27 1-11 4-26-1-44 2-15 2-22 7-28 1-12 4-29-1-45 2-13 2-22 6-30 1-14 4-32 0-57 1V1z"
          fill={`url(#${gradId})`}
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 24"
      preserveAspectRatio="none"
      fill="none"
      className="pointer-events-none absolute top-0 right-0 z-40 h-6 w-28 opacity-85"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0" />
          <stop offset="40%" stopColor="#e0f2fe" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.68" />
        </linearGradient>
      </defs>
      <path
        d="M0 0h120v14c-4-3-8 1-13-1.5-4.5-2.5-8.5 1.5-14-1.2-5-2.6-10 1.2-15.5-1.5-5.5-2.7-11.5.6-17.5-1.8-6-2.4-13-.4-20-2.5C28 2.2 14 1.2 0 0z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}

export function SeasonalSpiderweb({
  className = 'absolute top-0 right-0 z-30 size-12',
}: {
  className?: string;
}) {
  return (
    <div className={`${className} ${styles.webVibrate}`} aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <path
          d="M64 0L10 14M64 0L24 34M64 0L46 54M64 0H6M64 0V58"
          stroke="rgba(228, 228, 231, 0.24)"
          strokeWidth="0.9"
        />
        <path
          d="M22 0c1 9 5 16 12 22 6 5 15 9 30 9M36 0c1 6 4 11 9 15 4 4 10 6 19 6M49 0c1 3 3 6 6 8 3 2 5 3 9 3"
          stroke="rgba(228, 228, 231, 0.2)"
          strokeWidth="0.85"
        />
      </svg>
    </div>
  );
}

export function SeasonalFooterEyes() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [faded, setFaded] = useState(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const near = isPointNearRect({ x: e.clientX, y: e.clientY }, el.getBoundingClientRect(), 135);
      setFaded(near);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute -top-3.5 right-24 z-20 transition-opacity duration-300 ${
        faded ? 'opacity-10' : 'opacity-85'
      }`}
    >
      <svg viewBox="0 0 28 10" fill="none" className="h-2.5 w-7">
        <g className={styles.eyesBlink}>
          <path d="M2 5c2.5-2.5 6.5-2.5 9 0-2.5 2-6.5 2-9 0z" fill="#c084fc" />
          <path d="M17 5c2.5-2.5 6.5-2.5 9 0-2.5 2-6.5 2-9 0z" fill="#c084fc" />
          <circle cx="6.5" cy="5" r="1.1" fill="#faf5ff" />
          <circle cx="21.5" cy="5" r="1.1" fill="#faf5ff" />
        </g>
      </svg>
    </div>
  );
}

const EGG_THEMES = {
  lavender: { shell: '#ddd6fe', band: '#a78bfa', dot: '#f5f3ff' },
  mint: { shell: '#a7f3d0', band: '#34d399', dot: '#ecfdf5' },
  sky: { shell: '#bae6fd', band: '#38bdf8', dot: '#f0f9ff' },
} as const;

export function SeasonalEasterEgg({
  variant = 'lavender',
  className = '',
}: {
  variant?: keyof typeof EGG_THEMES;
  className?: string;
}) {
  const season = useLogoSeason();
  const { bursts, trigger } = useSeasonalBurst(season);
  const [hopKey, setHopKey] = useState(0);

  if (season !== 'easter') return null;

  const colors = EGG_THEMES[variant];

  const activate = () => {
    setHopKey((k) => k + 1);
    trigger('easter', `egg-${variant}`, 4);
  };

  return (
    <span className={`inline-flex items-center justify-center ${className}`}>
      <SeasonalBurstLayer bursts={bursts} />
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onMouseEnter={activate}
        onClick={activate}
        className={`relative cursor-pointer border-0 bg-transparent p-1 focus:outline-none ${styles.eggTrigger}`}
      >
        <svg
          key={hopKey}
          viewBox="0 0 18 22"
          fill="none"
          className={`h-5 w-4 drop-shadow-[0_3px_8px_rgba(0,0,0,0.65)] ${
            hopKey > 0 ? styles.eggPop : ''
          }`}
        >
          <path
            d="M9 1.5C5.5 1.5 2.5 8 2.5 13.5 2.5 17.8 5.3 20.5 9 20.5s6.5-2.7 6.5-7C15.5 8 12.5 1.5 9 1.5z"
            fill={colors.shell}
            stroke="rgba(15, 23, 42, 0.45)"
            strokeWidth="1"
          />
          <path
            d="M3.2 12.2l2.4-1.8 2.2 1.8 2.4-1.8 2.2 1.8 2.4-1.8"
            stroke={colors.band}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="7" cy="7" r="1.1" fill={colors.dot} />
          <circle cx="11.2" cy="15.5" r="1.2" fill={colors.band} opacity="0.85" />
        </svg>
      </button>
    </span>
  );
}

export function SeasonalEasterGrass() {
  return (
    <svg
      viewBox="0 0 600 18"
      preserveAspectRatio="none"
      className="pointer-events-none absolute bottom-0 left-0 h-4 w-full opacity-45"
      aria-hidden="true"
    >
      <path
        d="M8 18c1-6 3-10 6-13-1 5-1 9 1 13h5c1-4 3-7 5-10-1 4 0 7 1 10h68c2-5 4-9 7-12-1 4-1 8 1 12h4c1-3 2-6 4-8-1 3 0 6 1 8h118c1-5 3-10 6-13-1 5-1 9 1 13h6c1-4 2-7 4-9-1 3 0 6 1 9h142c1-5 4-9 7-12-1 4-1 8 1 12h5c1-4 3-6 4-9-1 3 0 6 1 9h112c1-5 3-9 6-12-1 4-1 8 1 12h6c1-3 2-6 4-8-1 3 0 5 1 8h16v1H8z"
        fill="#34d399"
        fillOpacity="0.35"
      />
    </svg>
  );
}

export function SeasonalPassingBat() {
  return (
    <svg
      viewBox="0 0 36 16"
      fill="none"
      className={`h-4 w-9 ${styles.batGlide}`}
      aria-hidden="true"
    >
      <path
        d="M18 9c-2-3-5-5-9-5-3 0-6 2-8 5 3-1 5 0 7 2 2-1 4-1 6 1l2 2 2-2c2-2 4-2 6-1 2-2 4-3 7-2-2-3-5-5-8-5-4 0-7 2-9 5z"
        fill="#e9d5ff"
      />
    </svg>
  );
}
