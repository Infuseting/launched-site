import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { NOINDEX_ROBOTS } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Administration',
  description: 'Gestion des comptes créateurs, quotas de sessions et stockage SFTP.',
  robots: NOINDEX_ROBOTS,
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
