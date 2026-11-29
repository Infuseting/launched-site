import { renderOgCard } from '@/lib/og-card';

export const alt = 'Launched — Hub Minecraft multi-instances & SFTP créateur';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return renderOgCard({
    badge: 'Windows · macOS · Linux',
    title: 'Le hub Minecraft conçu pour vos serveurs.',
    subtitle:
      'Dédoublonnement .minecraft jusqu’à -60 %, Vanilla/Fabric/Forge/NeoForge, Microsoft OAuth2 et SFTPGo.',
    chips: ['Dédoublonnement -60%', 'Microsoft OAuth2', 'Espace Créateur SFTPGo', 'Conformité UE'],
  });
}
