export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // Fall back to canonical public origin when env value is malformed.
    }
  }
  return 'https://launched.infuseting.fr';
}

export const SITE_URL = getSiteUrl();
export const SITE_ORIGIN = new URL(SITE_URL);
export const DISCORD_INVITE_URL =
  process.env.NEXT_PUBLIC_DISCORD_INVITE_URL?.trim() || 'https://discord.gg/MT2urwnNx';
export const GITHUB_REPO_URL = 'https://github.com/Infuseting/launched';
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`;
export const APP_LICENSE_URL = 'https://opensource.org/licenses/MIT';
