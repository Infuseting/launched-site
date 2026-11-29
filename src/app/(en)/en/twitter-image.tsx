import { renderOgCard } from '@/lib/og-card';

export const alt = 'Launched — Multi-instance Minecraft Hub & Creator SFTP';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return renderOgCard({
    badge: 'Windows · macOS · Linux',
    title: 'The Minecraft hub built for your servers.',
    subtitle:
      'Save up to 60% disk space with .minecraft deduplication, Vanilla/Fabric/Forge/NeoForge, Microsoft OAuth2 & SFTPGo.',
    chips: ['-60% Disk Footprint', 'Microsoft OAuth2', 'SFTPGo Creator Space', 'EU Hosted'],
  });
}
