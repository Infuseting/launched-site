import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { NOINDEX_ROBOTS } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Espace Créateur',
  description: 'Gérez vos sessions Minecraft, vos accès SFTP et vos données personnelles.',
  robots: NOINDEX_ROBOTS,
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return children;
}
