'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft, BarChart3, RefreshCw, Shield, Users } from 'lucide-react';
import Brand from '@/components/Brand';

interface AdminHeaderProps {
  activeTab: 'users' | 'stats';
  onRefresh: () => void;
  refreshing?: boolean;
  rightSlot?: ReactNode;
}

export default function AdminHeader({
  activeTab,
  onRefresh,
  refreshing = false,
  rightSlot,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard"
            aria-label="Retour au tableau de bord"
            className="rounded-full border border-white/10 bg-white/[0.03] p-2 text-zinc-300 hover:border-white/25 hover:text-white transition"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
          <Brand />
          <span className="text-zinc-600 font-mono" aria-hidden="true">
            /
          </span>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-300">
            <Shield className="size-3.5" aria-hidden="true" />
            <h1>Administration</h1>
          </div>

          <nav
            aria-label="Navigation administration"
            className="ml-1 inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] p-1"
          >
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'users'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Users className="size-3.5" aria-hidden="true" />
              <span>Utilisateurs</span>
            </Link>
            <Link
              href="/admin/stats"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'stats'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <BarChart3 className="size-3.5" aria-hidden="true" />
              <span>Statistiques</span>
            </Link>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {rightSlot}
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-white/25 hover:text-white disabled:opacity-50 transition cursor-pointer"
          >
            <RefreshCw
              className={`size-3.5 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Actualiser</span>
          </button>
        </div>
      </div>
    </header>
  );
}
