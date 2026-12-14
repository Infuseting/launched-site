'use client';

import React, { useMemo, useState } from 'react';
import type { BreakdownItem, DailySeriesPoint } from '@/lib/telemetry/stats-query';

export interface SeriesDescriptor {
  key: keyof Pick<
    DailySeriesPoint,
    | 'launcherOpens'
    | 'launcherUniqueUsers'
    | 'gameLaunches'
    | 'webPageViews'
    | 'webUniqueVisitors'
    | 'installerDownloads'
    | 'gameExitsCrash'
    | 'syncFail'
  >;
  label: string;
  color: string;
}

const CHART_PALETTE = [
  '#2563eb', // primary blue
  '#f56e28', // brand thrust orange
  '#10b981', // emerald live
  '#38bdf8', // sky
  '#a78bfa', // violet
  '#f43f5e', // rose
  '#eab308', // amber
  '#94a3b8', // slate
];

function formatShortDate(isoDate: string): string {
  const [, month, day] = isoDate.split('-');
  return `${day}/${month}`;
}

export function TelemetryAreaChart({
  data,
  series,
  title,
  subtitle,
}: {
  data: DailySeriesPoint[];
  series: SeriesDescriptor[];
  title: string;
  subtitle?: string;
}) {
  const [hiddenKeys, setHiddenKeys] = useState<Set<string>>(() => new Set());
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const activeSeries = useMemo(
    () => series.filter((s) => !hiddenKeys.has(s.key)),
    [series, hiddenKeys],
  );

  const maxVal = useMemo(() => {
    let max = 1;
    for (const point of data) {
      for (const s of activeSeries) {
        const val = point[s.key];
        if (val > max) max = val;
      }
    }
    return max;
  }, [data, activeSeries]);

  const width = 800;
  const height = 250;
  const padLeft = 42;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const getX = (index: number) => {
    if (data.length <= 1) return padLeft + innerW / 2;
    return padLeft + (index / (data.length - 1)) * innerW;
  };
  const getY = (val: number) => padTop + innerH - (val / maxVal) * innerH;

  const toggleKey = (key: string) => {
    setHiddenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else if (activeSeries.length > 1) next.add(key);
      return next;
    });
  };

  const hoveredPoint = hoverIndex !== null ? data[hoverIndex] : null;
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const labelStep = Math.max(1, Math.ceil(data.length / 8));

  return (
    <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white">{title}</h2>
          {subtitle && <p className="text-xs text-zinc-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {series.map((s) => {
            const isHidden = hiddenKeys.has(s.key);
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleKey(s.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                  isHidden
                    ? 'border-white/5 bg-white/[0.02] text-zinc-500'
                    : 'border-white/12 bg-white/[0.05] text-zinc-200 hover:border-white/25'
                }`}
              >
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: isHidden ? '#52525b' : s.color }}
                  aria-hidden="true"
                />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-56 sm:h-64 overflow-visible select-none"
          onMouseLeave={() => setHoverIndex(null)}
          role="img"
          aria-label={title}
        >
          <defs>
            {activeSeries.map((s) => (
              <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
                <stop offset="100%" stopColor={s.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {/* Horizontal grid & Y labels */}
          {yTicks.map((t) => {
            const y = padTop + innerH * (1 - t);
            const val = Math.round(maxVal * t);
            return (
              <g key={t}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray={t === 0 ? undefined : '3 3'}
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-zinc-500 text-[10px] font-mono tabular-nums"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* X axis date labels */}
          {data.map((point, i) => {
            if (i % labelStep !== 0 && i !== data.length - 1) return null;
            return (
              <text
                key={point.date}
                x={getX(i)}
                y={height - 6}
                textAnchor="middle"
                className="fill-zinc-500 text-[10px] font-mono tabular-nums"
              >
                {formatShortDate(point.date)}
              </text>
            );
          })}

          {/* Areas & Lines */}
          {activeSeries.map((s) => {
            if (data.length === 0) return null;
            const points = data.map((d, i) => `${getX(i)},${getY(d[s.key])}`).join(' ');
            const areaPath = `M ${getX(0)},${padTop + innerH} L ${data
              .map((d, i) => `${getX(i)},${getY(d[s.key])}`)
              .join(' L ')} L ${getX(data.length - 1)},${padTop + innerH} Z`;
            return (
              <g key={s.key}>
                <path d={areaPath} fill={`url(#grad-${s.key})`} />
                <polyline
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={points}
                />
              </g>
            );
          })}

          {/* Hover crosshair & dots */}
          {hoverIndex !== null && hoveredPoint && (
            <g>
              <line
                x1={getX(hoverIndex)}
                y1={padTop}
                x2={getX(hoverIndex)}
                y2={padTop + innerH}
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1"
              />
              {activeSeries.map((s) => (
                <circle
                  key={s.key}
                  cx={getX(hoverIndex)}
                  cy={getY(hoveredPoint[s.key])}
                  r="4"
                  fill={s.color}
                  stroke="#050505"
                  strokeWidth="1.5"
                />
              ))}
            </g>
          )}

          {/* Invisible hover columns */}
          {data.map((point, i) => {
            const colW = data.length > 1 ? innerW / (data.length - 1) : innerW;
            return (
              <rect
                key={point.date}
                x={getX(i) - colW / 2}
                y={padTop}
                width={colW}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoverIndex(i)}
              />
            );
          })}
        </svg>

        {hoveredPoint && hoverIndex !== null && (
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-white/10 bg-[#0b0c12]/95 px-3.5 py-2 text-xs">
            <span className="font-mono font-semibold text-white">{hoveredPoint.date}</span>
            {activeSeries.map((s) => (
              <span key={s.key} className="inline-flex items-center gap-1.5 text-zinc-300">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: s.color }}
                  aria-hidden="true"
                />
                <span className="text-zinc-400">{s.label} :</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {hoveredPoint[s.key].toLocaleString('fr-FR')}
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function DonutBreakdownCard({
  title,
  items,
  labelMap,
  emptyLabel = 'Aucune donnée',
}: {
  title: string;
  items: BreakdownItem[];
  labelMap?: Record<string, string>;
  emptyLabel?: string;
}) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    if (total === 0) return [];
    let offset = 0;
    return items.map((item, idx) => {
      const fraction = item.count / total;
      const length = fraction * circumference;
      const seg = {
        ...item,
        color: CHART_PALETTE[idx % CHART_PALETTE.length],
        length,
        offset,
        pct: Math.round(fraction * 1000) / 10,
      };
      offset += length;
      return seg;
    });
  }, [items, total, circumference]);

  const activeSeg = activeIdx !== null ? segments[activeIdx] : null;

  return (
    <section className="surface-card rounded-2xl p-5 flex flex-col gap-4">
      <h3 className="text-sm font-bold text-white">{title}</h3>

      {total === 0 ? (
        <div className="flex flex-1 items-center justify-center py-8 text-xs text-zinc-500">
          {emptyLabel}
        </div>
      ) : (
        <div className="flex items-center gap-5">
          <div className="relative shrink-0 size-28">
            <svg
              viewBox="0 0 100 100"
              className="size-full -rotate-90"
              role="img"
              aria-label={title}
            >
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="12"
              />
              {segments.map((seg, idx) => (
                <circle
                  key={seg.key}
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={activeIdx === idx ? 14 : 12}
                  strokeDasharray={`${seg.length} ${circumference - seg.length}`}
                  strokeDashoffset={-seg.offset}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseLeave={() => setActiveIdx(null)}
                  className="transition-all cursor-pointer"
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-sm font-black text-white tabular-nums">
                {activeSeg ? `${activeSeg.pct}%` : total.toLocaleString('fr-FR')}
              </span>
              <span className="text-[10px] text-zinc-400 truncate max-w-[70px]">
                {activeSeg ? (labelMap?.[activeSeg.key] ?? activeSeg.key) : 'Total'}
              </span>
            </div>
          </div>

          <ul className="flex-1 space-y-1.5 min-w-0">
            {segments.slice(0, 6).map((seg, idx) => (
              <li
                key={seg.key}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
                className="flex items-center justify-between gap-2 text-xs rounded-md px-1.5 py-0.5 hover:bg-white/[0.04] transition"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-zinc-300">{labelMap?.[seg.key] ?? seg.key}</span>
                </span>
                <span className="font-mono text-zinc-400 tabular-nums shrink-0">
                  {seg.count.toLocaleString('fr-FR')} ({seg.pct}%)
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function HorizontalBarsCard({
  title,
  items,
  labelMap,
  accentColor = '#2563eb',
  emptyLabel = 'Aucune donnée',
}: {
  title: string;
  items: BreakdownItem[];
  labelMap?: Record<string, string>;
  accentColor?: string;
  emptyLabel?: string;
}) {
  const total = items.reduce((sum, i) => sum + i.count, 0);
  const max = items.reduce((m, i) => Math.max(m, i.count), 1);

  return (
    <section className="surface-card rounded-2xl p-5 flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white">{title}</h3>
        <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
          {total.toLocaleString('fr-FR')}
        </span>
      </div>

      {total === 0 ? (
        <div className="flex flex-1 items-center justify-center py-6 text-xs text-zinc-500">
          {emptyLabel}
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const pctWidth = Math.round((item.count / max) * 100);
            const share = total > 0 ? Math.round((item.count / total) * 1000) / 10 : 0;
            return (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-zinc-300 font-medium">
                    {labelMap?.[item.key] ?? item.key}
                  </span>
                  <span className="font-mono text-zinc-400 tabular-nums shrink-0">
                    {item.count.toLocaleString('fr-FR')} · {share}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pctWidth}%`,
                      backgroundColor: accentColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function FunnelCard({
  visit,
  openLauncher,
  downloadClick,
}: {
  visit: number;
  openLauncher: number;
  downloadClick: number;
}) {
  const steps = [
    { label: 'Visites /launch/[slug]', count: visit, color: '#2563eb' },
    { label: 'Clics « Ouvrir dans Launched »', count: openLauncher, color: '#10b981' },
    { label: 'Clics « Télécharger »', count: downloadClick, color: '#f56e28' },
  ];
  const base = Math.max(visit, 1);

  return (
    <section className="surface-card rounded-2xl p-5 flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-bold text-white">Entonnoir de lancement web</h3>
        <p className="text-xs text-zinc-400 mt-0.5">Conversion des liens partagés /launch/[slug]</p>
      </div>
      <div className="space-y-3">
        {steps.map((step) => {
          const pct = visit > 0 ? Math.min(100, Math.round((step.count / base) * 1000) / 10) : 0;
          return (
            <div key={step.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300">{step.label}</span>
                <span className="font-mono text-white tabular-nums">
                  {step.count.toLocaleString('fr-FR')}{' '}
                  <span className="text-zinc-500">({pct}%)</span>
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, backgroundColor: step.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
