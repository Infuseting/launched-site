import { GITHUB_RELEASES_URL } from './site';

export interface GitHubReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
  contentType: string;
  digest: string | null;
}

export interface GitHubRelease {
  version: string;
  name: string;
  body: string;
  publishedAt: string | null;
  htmlUrl: string;
  assets: GitHubReleaseAsset[];
}

export function parseGitHubRelease(data: unknown): GitHubRelease | null {
  if (!data || typeof data !== 'object') return null;
  const raw = data as Record<string, unknown>;
  if (typeof raw.tag_name !== 'string' || !Array.isArray(raw.assets)) return null;

  const assets: GitHubReleaseAsset[] = [];
  for (const item of raw.assets) {
    if (!item || typeof item !== 'object') continue;
    const asset = item as Record<string, unknown>;
    if (
      typeof asset.name !== 'string' ||
      typeof asset.browser_download_url !== 'string' ||
      !asset.browser_download_url.startsWith('https://')
    ) {
      continue;
    }

    const rawDigest = typeof asset.digest === 'string' ? asset.digest.trim() : '';
    const digest = /^sha256:[a-f0-9]{64}$/i.test(rawDigest)
      ? rawDigest.slice('sha256:'.length).toLowerCase()
      : null;

    assets.push({
      name: asset.name,
      browser_download_url: asset.browser_download_url,
      size: typeof asset.size === 'number' && Number.isFinite(asset.size) ? asset.size : 0,
      contentType:
        typeof asset.content_type === 'string' ? asset.content_type : 'application/octet-stream',
      digest,
    });
  }

  const htmlUrl =
    typeof raw.html_url === 'string' && raw.html_url.startsWith('https://')
      ? raw.html_url
      : `${GITHUB_RELEASES_URL}/tag/${encodeURIComponent(raw.tag_name)}`;

  return {
    version: raw.tag_name,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : raw.tag_name,
    body: typeof raw.body === 'string' ? raw.body : '',
    publishedAt: typeof raw.published_at === 'string' ? raw.published_at : null,
    htmlUrl,
    assets,
  };
}

export async function getLatestRelease(): Promise<GitHubRelease | null> {
  try {
    const res = await fetch('https://api.github.com/repos/Infuseting/launched/releases/latest', {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      console.error(`GitHub API error: ${res.status} ${res.statusText}`);
      return null;
    }

    return parseGitHubRelease(await res.json());
  } catch (e) {
    console.error('Failed to fetch GitHub release', e);
    return null;
  }
}

export async function getRecentReleases(limit = 4): Promise<GitHubRelease[]> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/Infuseting/launched/releases?per_page=${Math.min(Math.max(limit, 1), 10)}`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (!res.ok) return [];
    const list: unknown = await res.json();
    if (!Array.isArray(list)) return [];

    const releases: GitHubRelease[] = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;
      if (obj.draft === true || obj.prerelease === true) continue;
      const parsed = parseGitHubRelease(obj);
      if (parsed) releases.push(parsed);
    }
    return releases;
  } catch {
    return [];
  }
}

export const PLATFORM_EXTENSIONS = {
  windows: ['.msi'],
  macos: ['.dmg'],
  linux: ['.AppImage', '.deb', '.rpm'],
} as const;

export function resolveDownloadForOs(
  release: GitHubRelease | null,
  os: 'windows' | 'macos' | 'linux' | 'unknown',
  fallbackUrl: string,
): { url: string; tag: string | null } {
  if (!release) {
    return { url: fallbackUrl, tag: null };
  }

  if (os === 'windows' || os === 'macos' || os === 'linux') {
    const match = PLATFORM_EXTENSIONS[os]
      .map((ext) => ({ ext, asset: release.assets.find((a) => a.name.endsWith(ext)) }))
      .find((entry) => Boolean(entry.asset));
    const osLabel = os === 'windows' ? 'Windows' : os === 'macos' ? 'macOS' : 'Linux';
    return {
      url: match?.asset?.browser_download_url || fallbackUrl,
      tag: match
        ? `${osLabel} · ${match.ext} (${release.version})`
        : `${osLabel} · ${release.version}`,
    };
  }

  return {
    url: fallbackUrl,
    tag: release.version,
  };
}
