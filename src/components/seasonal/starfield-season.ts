import type { LogoSeason } from '@/lib/logo-season';

export interface SeasonalFlake {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  vy: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  depth: number;
  color: string;
}

export interface SeasonalCanvasState {
  particles: SeasonalFlake[];
}

const DEFAULT_STAR_COLORS: readonly string[] = [
  '255, 255, 255',
  '255, 255, 255',
  '255, 255, 255',
  '191, 219, 254',
  '147, 197, 253',
  '254, 215, 170',
];

const SEASONAL_STAR_COLORS: Partial<Record<LogoSeason, readonly string[]>> = {
  winter: ['255, 255, 255', '224, 242, 254', '186, 230, 253', '125, 211, 252'],
  halloween: ['255, 255, 255', '216, 180, 254', '253, 186, 116', '192, 132, 252'],
  valentine: ['255, 255, 255', '254, 205, 211', '253, 164, 175', '254, 215, 170'],
  easter: ['255, 255, 255', '167, 243, 208', '221, 214, 254', '253, 230, 138'],
};

const DEFAULT_BACKDROP_GRADIENT =
  'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(20, 36, 71, 0.55) 0%, rgba(37, 99, 235, 0.09) 42%, transparent 72%), radial-gradient(circle at 86% 24%, rgba(37, 99, 235, 0.08) 0%, transparent 40%), radial-gradient(circle at 14% 78%, rgba(16, 185, 129, 0.05) 0%, transparent 45%)';

const SEASONAL_GRADIENTS: Partial<Record<LogoSeason, string>> = {
  winter:
    'radial-gradient(ellipse 85% 58% at 50% -10%, rgba(14, 116, 144, 0.42) 0%, rgba(56, 189, 248, 0.14) 44%, transparent 74%), radial-gradient(circle at 84% 22%, rgba(186, 230, 253, 0.12) 0%, transparent 42%), radial-gradient(circle at 14% 78%, rgba(14, 165, 233, 0.08) 0%, transparent 46%)',
  halloween:
    'radial-gradient(ellipse 82% 56% at 50% -10%, rgba(76, 29, 149, 0.42) 0%, rgba(126, 34, 206, 0.12) 45%, transparent 74%), radial-gradient(circle at 86% 26%, rgba(234, 88, 12, 0.09) 0%, transparent 42%), radial-gradient(circle at 15% 82%, rgba(147, 51, 234, 0.08) 0%, transparent 46%)',
  valentine:
    'radial-gradient(ellipse 82% 55% at 50% -10%, rgba(20, 36, 71, 0.52) 0%, rgba(225, 29, 72, 0.12) 44%, transparent 74%), radial-gradient(circle at 82% 22%, rgba(251, 113, 133, 0.11) 0%, transparent 42%), radial-gradient(circle at 16% 78%, rgba(244, 114, 182, 0.07) 0%, transparent 46%)',
  easter:
    'radial-gradient(ellipse 82% 55% at 50% -10%, rgba(20, 36, 71, 0.48) 0%, rgba(16, 185, 129, 0.11) 42%, transparent 74%), radial-gradient(circle at 85% 24%, rgba(167, 139, 250, 0.11) 0%, transparent 42%), radial-gradient(circle at 16% 80%, rgba(253, 224, 71, 0.07) 0%, transparent 46%)',
};

/** Heart-shaped constellation vertices in normalized viewport coordinates (upper-right sky). */
export const VALENTINE_CONSTELLATION_POINTS: readonly [number, number][] = [
  [0.78, 0.17],
  [0.745, 0.135],
  [0.705, 0.155],
  [0.715, 0.215],
  [0.78, 0.275],
  [0.845, 0.215],
  [0.855, 0.155],
  [0.815, 0.135],
];

const EASTER_FIREFLY_COLORS = ['167, 243, 208', '221, 214, 254', '253, 230, 138'];

function createSeededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

export function getBackdropGradient(season: LogoSeason): string {
  return SEASONAL_GRADIENTS[season] ?? DEFAULT_BACKDROP_GRADIENT;
}

export function getStarColors(season: LogoSeason): readonly string[] {
  return SEASONAL_STAR_COLORS[season] ?? DEFAULT_STAR_COLORS;
}

export function createSeasonalCanvasState(
  season: LogoSeason,
  width: number,
  height: number,
): SeasonalCanvasState {
  const next = createSeededRandom(73913);

  if (season === 'winter') {
    const count = width < 640 ? 18 : 30;
    return {
      particles: Array.from({ length: count }, () => ({
        x: next() * width,
        y: next() * height,
        radius: 1.0 + next() * 1.6,
        alpha: 0.22 + next() * 0.38,
        vy: 12 + next() * 16,
        swayAmp: 6 + next() * 10,
        swaySpeed: 0.45 + next() * 0.55,
        phase: next() * Math.PI * 2,
        depth: 0.06 + next() * 0.12,
        color: '224, 242, 254',
      })),
    };
  }

  if (season === 'halloween') {
    const count = width < 640 ? 5 : 8;
    return {
      particles: Array.from({ length: count }, (_, idx) => ({
        x: next() * width,
        y: height * (0.45 + next() * 0.55),
        radius: 1.2 + next() * 1.4,
        alpha: 0.18 + next() * 0.22,
        vy: -(8 + next() * 10),
        swayAmp: 8 + next() * 10,
        swaySpeed: 0.5 + next() * 0.6,
        phase: next() * Math.PI * 2,
        depth: 0.05 + next() * 0.08,
        color: idx % 2 === 0 ? '192, 132, 252' : '251, 146, 60',
      })),
    };
  }

  if (season === 'easter') {
    const count = width < 640 ? 10 : 18;
    return {
      particles: Array.from({ length: count }, (_, idx) => ({
        x: next() * width,
        y: height * (0.64 + next() * 0.34),
        radius: 1.1 + next() * 1.5,
        alpha: 0.18 + next() * 0.28,
        vy: -(4 + next() * 6),
        swayAmp: 10 + next() * 12,
        swaySpeed: 0.4 + next() * 0.55,
        phase: next() * Math.PI * 2,
        depth: 0.05 + next() * 0.08,
        color: EASTER_FIREFLY_COLORS[idx % EASTER_FIREFLY_COLORS.length],
      })),
    };
  }

  return { particles: [] };
}

function wrapCoord(value: number, max: number): number {
  if (max <= 0) return 0;
  const mod = value % max;
  return mod < 0 ? mod + max : mod;
}

export function drawSeasonalCanvasLayer(
  ctx: CanvasRenderingContext2D,
  season: LogoSeason,
  state: SeasonalCanvasState,
  t: number,
  width: number,
  height: number,
  scrollY: number,
  reducedMotion: boolean,
): void {
  if (season === 'valentine' && width >= 640) {
    const pts = VALENTINE_CONSTELLATION_POINTS.map(([nx, ny]) => ({
      x: nx * width,
      y: wrapCoord(ny * height - (reducedMotion ? 0 : scrollY * 0.04), height),
    }));

    ctx.save();
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.17)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.stroke();

    for (let i = 0; i < pts.length; i += 1) {
      const pt = pts[i];
      const pulse = reducedMotion ? 1 : 0.72 + 0.28 * Math.sin(t * 1.2 + i);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.55, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(254, 205, 211, ${(0.58 * pulse).toFixed(3)})`;
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (state.particles.length === 0) return;

  const activeTime = reducedMotion ? 0 : t;
  const activeScroll = reducedMotion ? 0 : scrollY;

  for (const p of state.particles) {
    const px = wrapCoord(p.x + Math.sin(activeTime * p.swaySpeed + p.phase) * p.swayAmp, width);
    const py = wrapCoord(p.y + activeTime * p.vy - activeScroll * p.depth, height);
    const pulse = reducedMotion ? 1 : 0.7 + 0.3 * Math.sin(activeTime * 1.1 + p.phase);
    const alpha = Math.min(0.65, p.alpha * pulse);

    ctx.beginPath();
    ctx.arc(px, py, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(3)})`;
    ctx.fill();
  }
}
