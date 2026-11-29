import { clearStoredToken } from '@/lib/browser-auth';
import Image from 'next/image';
import React from 'react';
import Link from 'next/link';
import { Shield, LogOut, Server } from 'lucide-react';
import type { DashboardUser } from '@/types/dashboard';
import Brand from '@/components/Brand';

interface DashboardHeaderProps {
  user: DashboardUser;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ user }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="font-black tracking-tighter text-xl text-white hover:text-blue-400 transition-colors"
          >
            <Brand />
          </Link>
          <span className="text-zinc-600 font-mono">/</span>
          <span className="text-xs font-medium text-zinc-300">Espace Créateur</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
          <Link
            href="/serveurs"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-white/25 hover:text-white transition"
          >
            <Server className="size-3.5 text-emerald-400" aria-hidden="true" />
            <span>Serveurs publics</span>
          </Link>

          {user.role === 'ADMIN' && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-300 hover:bg-blue-500/20 transition"
            >
              <Shield className="size-3.5" aria-hidden="true" />
              <span>Administration</span>
            </Link>
          )}

          <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] py-1 pl-1.5 pr-3">
            {user.avatar ? (
              <Image
                src={user.avatar}
                alt=""
                width={26}
                height={26}
                unoptimized
                className="size-6 rounded-full border border-white/10"
              />
            ) : (
              <div className="size-6 rounded-full bg-white/10" />
            )}
            <span className="text-xs font-medium text-zinc-200">{user.username}</span>
            <span className="hidden sm:inline-block rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
              {user.role === 'ADMIN' ? 'Admin' : 'Créateur'}
            </span>
          </div>

          <a
            href="/api/auth/logout"
            onClick={clearStoredToken}
            title="Déconnexion"
            aria-label="Déconnexion"
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white transition"
          >
            <LogOut className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
