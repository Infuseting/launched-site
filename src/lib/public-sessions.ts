import { prisma } from '@/lib/prisma';

export type LoaderKind = 'vanilla' | 'fabric' | 'forge' | 'neoforge' | 'quilt';

export interface PublicSessionLink {
  name: string;
  url: string;
}

export interface PublicSession {
  slug: string;
  name: string;
  minecraft: string;
  loader: LoaderKind;
  loaderVersion: string | null;
  welcome: string;
  credits: string;
  hostname: string | null;
  crack: boolean;
  updatedAt: string;
  links: PublicSessionLink[];
}

export type PublicSessionsResult =
  { status: 'ok'; sessions: PublicSession[] } | { status: 'unavailable'; sessions: [] };

const CACHE_TTL_MS = 60_000;
const DB_TIMEOUT_MS = 2_500;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

let positiveCache: { expiresAt: number; sessions: PublicSession[] } | null = null;

export function invalidatePublicSessionsCache(): void {
  positiveCache = null;
}

function safePublicLink(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : null;
  } catch {
    return null;
  }
}

export function resolveLoader(row: {
  fabric?: string | null;
  forge?: string | null;
  neoforge?: string | null;
  quilt?: string | null;
}): { loader: LoaderKind; loaderVersion: string | null } {
  if (row.fabric) return { loader: 'fabric', loaderVersion: row.fabric };
  if (row.forge) return { loader: 'forge', loaderVersion: row.forge };
  if (row.neoforge) return { loader: 'neoforge', loaderVersion: row.neoforge };
  if (row.quilt) return { loader: 'quilt', loaderVersion: row.quilt };
  return { loader: 'vanilla', loaderVersion: null };
}

export function formatLoaderLabel(loader: LoaderKind, loaderVersion: string | null): string {
  const names: Record<LoaderKind, string> = {
    vanilla: 'Vanilla',
    fabric: 'Fabric',
    forge: 'Forge',
    neoforge: 'NeoForge',
    quilt: 'Quilt',
  };
  return loaderVersion ? `${names[loader]} ${loaderVersion}` : names[loader];
}

export interface RawPublicSessionRow {
  slug: string;
  name: string;
  minecraft: string;
  forge: string | null;
  fabric: string | null;
  neoforge: string | null;
  quilt: string | null;
  welcome: string;
  credits: string;
  hostname: string | null;
  crack: boolean;
  updatedAt: Date | string;
  links?: { name: string; url: string }[];
}

export function sanitizePublicSession(row: RawPublicSessionRow): PublicSession {
  const { loader, loaderVersion } = resolveLoader(row);
  const links: PublicSessionLink[] = [];
  for (const link of row.links ?? []) {
    const safeUrl = safePublicLink(link.url);
    if (safeUrl && link.name.trim()) {
      links.push({ name: link.name.trim(), url: safeUrl });
    }
  }

  return {
    slug: row.slug,
    name: row.name,
    minecraft: row.minecraft,
    loader,
    loaderVersion,
    welcome: row.welcome,
    credits: row.credits,
    hostname: row.hostname || null,
    crack: Boolean(row.crack),
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
    links,
  };
}

async function withDbTimeout<T>(promise: Promise<T>): Promise<T> {
  // Attach catch handler so a late rejection after timeout cannot trigger UnhandledPromiseRejection.
  promise.catch(() => {});
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Database timeout')), DB_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function getPublicSessions(): Promise<PublicSessionsResult> {
  if (positiveCache && positiveCache.expiresAt > Date.now()) {
    return { status: 'ok', sessions: positiveCache.sessions };
  }

  if (!process.env.DATABASE_URL?.trim()) {
    return { status: 'unavailable', sessions: [] };
  }

  try {
    const rows = await withDbTimeout(
      prisma.session.findMany({
        where: { publicAccess: true, showInLauncher: true },
        select: {
          slug: true,
          name: true,
          minecraft: true,
          forge: true,
          fabric: true,
          neoforge: true,
          quilt: true,
          welcome: true,
          credits: true,
          hostname: true,
          crack: true,
          updatedAt: true,
          links: { select: { name: true, url: true } },
        },
        orderBy: { updatedAt: 'desc' },
        take: 200,
      }),
    );

    const sessions = rows.map(sanitizePublicSession);
    positiveCache = {
      expiresAt: Date.now() + CACHE_TTL_MS,
      sessions,
    };
    return { status: 'ok', sessions };
  } catch {
    return { status: 'unavailable', sessions: [] };
  }
}

export async function getPublicSessionBySlug(
  slug: string,
): Promise<
  { status: 'ok'; session: PublicSession | null } | { status: 'unavailable'; session: null }
> {
  if (!SLUG_RE.test(slug)) {
    return { status: 'ok', session: null };
  }

  if (!process.env.DATABASE_URL?.trim()) {
    return { status: 'unavailable', session: null };
  }

  try {
    const row = await withDbTimeout(
      prisma.session.findFirst({
        where: { slug, publicAccess: true, showInLauncher: true },
        select: {
          slug: true,
          name: true,
          minecraft: true,
          forge: true,
          fabric: true,
          neoforge: true,
          quilt: true,
          welcome: true,
          credits: true,
          hostname: true,
          crack: true,
          updatedAt: true,
          links: { select: { name: true, url: true } },
        },
      }),
    );

    return { status: 'ok', session: row ? sanitizePublicSession(row) : null };
  } catch {
    return { status: 'unavailable', session: null };
  }
}
