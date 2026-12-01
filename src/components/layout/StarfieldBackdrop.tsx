'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useLogoSeason } from '@/hooks/useLogoSeason';
import {
  createSeasonalCanvasState,
  drawSeasonalCanvasLayer,
  getBackdropGradient,
  getStarColors,
} from '@/components/seasonal/starfield-season';
import { SeasonalPassingBat } from '@/components/seasonal/SeasonalAccents';

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  depth: number;
  color: string;
}

function createStars(
  count: number,
  width: number,
  height: number,
  palette: readonly string[],
): Star[] {
  // Deterministic pseudo-random distribution so starfield never flickers on re-render.
  let seed = 42197;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  return Array.from({ length: count }, () => {
    const tier = next();
    return {
      x: next() * width,
      y: next() * height,
      radius: tier > 0.9 ? 1.55 : tier > 0.6 ? 1.1 : 0.7,
      baseAlpha: 0.16 + next() * 0.52,
      phase: next() * Math.PI * 2,
      speed: 0.4 + next() * 1.1,
      depth: 0.03 + next() * 0.1,
      color: palette[Math.floor(next() * palette.length)],
    };
  });
}

export default function StarfieldBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const season = useLogoSeason();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = getStarColors(season);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let stars = createStars(width < 640 ? 75 : 135, width, height, palette);
    let seasonalState = createSeasonalCanvasState(season, width, height);
    let rafId = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = createStars(width < 640 ? 75 : 135, width, height, palette);
      seasonalState = createSeasonalCanvasState(season, width, height);
    };

    const draw = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);
      const scrollY = reducedMotion ? 0 : window.scrollY;
      const t = timeMs * 0.001;

      for (const star of stars) {
        const yOffset = (star.y - scrollY * star.depth) % height;
        const py = yOffset < 0 ? yOffset + height : yOffset;
        const twinkle = reducedMotion ? 1 : 0.68 + 0.32 * Math.sin(t * star.speed + star.phase);
        const alpha = Math.min(0.85, star.baseAlpha * twinkle);

        ctx.beginPath();
        ctx.arc(star.x, py, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${star.color}, ${alpha.toFixed(3)})`;
        ctx.fill();

        // Crisp 4-point glint on the brightest stars only.
        if (star.radius > 1.45 && alpha > 0.48) {
          ctx.fillStyle = `rgba(${star.color}, ${(alpha * 0.35).toFixed(3)})`;
          ctx.fillRect(star.x - 3.5, py - 0.35, 7, 0.7);
          ctx.fillRect(star.x - 0.35, py - 3.5, 0.7, 7);
        }
      }

      drawSeasonalCanvasLayer(ctx, season, seasonalState, t, width, height, scrollY, reducedMotion);
    };

    resize();
    draw(0);

    const handleResize = () => {
      resize();
      if (reducedMotion) draw(0);
    };
    window.addEventListener('resize', handleResize);

    const startLoop = () => {
      if (reducedMotion || document.hidden || rafId) return;
      const tick = (now: number) => {
        draw(now);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    startLoop();

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, season]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Subtle deep-space atmospheric glow anchored around the #142447 midnight navy and royal blue brand */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: getBackdropGradient(season),
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {season === 'halloween' && !reducedMotion && <SeasonalPassingBat />}
    </div>
  );
}
