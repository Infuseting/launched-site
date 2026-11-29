import { renderOgCard } from '@/lib/og-card';

export const alt = 'Serveurs publics Minecraft — Launched';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return renderOgCard({
    badge: 'Annuaire public',
    title: 'Serveurs & sessions publiques',
    subtitle:
      'Explorez les mondes Minecraft Vanilla, Fabric, Forge et NeoForge prêts à être lancés en un clic.',
    chips: ['launched://', 'Fabric · Forge · NeoForge', 'Sync automatique'],
  });
}
