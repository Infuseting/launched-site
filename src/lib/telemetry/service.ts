import { prisma } from '@/lib/prisma';
import { checkAndMarkDailyUnique } from '@/lib/telemetry/ephemeral-dedup';
import { v, ValidationError } from '@/lib/validations/validator';

export const TELEMETRY_EVENTS = [
  'launcher_open',
  'session_launch',
  'sync_result',
  'game_exit',
  'launcher_error',
  'web_page_view',
  'installer_download',
  'launch_funnel',
] as const;

export type TelemetryEventName = (typeof TELEMETRY_EVENTS)[number];

const OS_VALUES = ['windows', 'macos', 'linux', 'other'] as const;
const ARCH_VALUES = ['x86_64', 'aarch64', 'x86', 'other'] as const;
const AUTH_MODE_VALUES = ['discord', 'guest'] as const;
const RAM_BUCKET_VALUES = ['<=4g', '8g', '16g', '32g+'] as const;
const LOADER_VALUES = ['vanilla', 'forge', 'fabric', 'neoforge', 'quilt', 'other'] as const;
const AUTH_TYPE_VALUES = ['microsoft', 'crack'] as const;
const LAUNCH_SOURCE_VALUES = ['deep_link', 'manual'] as const;
const SYNC_DURATION_VALUES = ['<5s', '5-30s', '30s-2m', '2m+'] as const;
const SYNC_BYTES_VALUES = ['0', '<10mb', '10-100mb', '100mb-1gb', '1gb+'] as const;
const PLAY_DURATION_VALUES = ['<5m', '5-30m', '30m-2h', '2h+'] as const;
const GAME_EXIT_VALUES = ['normal', 'crash'] as const;
const ERROR_CATEGORIES = [
  'auth_discord',
  'auth_microsoft',
  'sync_network',
  'sync_disk',
  'install_java',
  'install_loader',
  'launch_spawn',
  'update',
  'other',
] as const;
const LOCALE_VALUES = ['fr', 'en'] as const;
const EXTENSION_VALUES = ['.exe', '.msi', '.dmg', '.AppImage', '.deb', '.rpm', 'other'] as const;
const FUNNEL_STEPS = ['visit', 'open_launcher', 'download_click'] as const;

const safeVersion = v.string().trim().min(1).max(32);
const safeSlug = v.string().trim().min(1).max(64);

const schemas = {
  launcher_open: v.object({
    event: v.string().oneOf(['launcher_open']),
    os: v.string().oneOf(OS_VALUES),
    arch: v.string().oneOf(ARCH_VALUES),
    version: safeVersion,
    authMode: v.string().oneOf(AUTH_MODE_VALUES),
    ramBucket: v.string().oneOf(RAM_BUCKET_VALUES),
  }),
  session_launch: v.object({
    event: v.string().oneOf(['session_launch']),
    sessionSlug: safeSlug,
    mcVersion: safeVersion,
    loader: v.string().oneOf(LOADER_VALUES),
    authType: v.string().oneOf(AUTH_TYPE_VALUES),
    launchSource: v.string().oneOf(LAUNCH_SOURCE_VALUES),
    discordRpcActive: v.boolean(),
  }),
  sync_result: v.object({
    event: v.string().oneOf(['sync_result']),
    success: v.boolean(),
    durationBucket: v.string().oneOf(SYNC_DURATION_VALUES),
    bytesBucket: v.string().oneOf(SYNC_BYTES_VALUES),
  }),
  game_exit: v.object({
    event: v.string().oneOf(['game_exit']),
    status: v.string().oneOf(GAME_EXIT_VALUES),
    playDurationBucket: v.string().oneOf(PLAY_DURATION_VALUES),
  }),
  launcher_error: v.object({
    event: v.string().oneOf(['launcher_error']),
    category: v.string().oneOf(ERROR_CATEGORIES),
  }),
  web_page_view: v.object({
    event: v.string().oneOf(['web_page_view']),
    route: v.string().trim().min(1).max(120),
    locale: v.string().oneOf(LOCALE_VALUES),
  }),
  installer_download: v.object({
    event: v.string().oneOf(['installer_download']),
    os: v.string().oneOf(OS_VALUES),
    extension: v.string().oneOf(EXTENSION_VALUES),
  }),
  launch_funnel: v.object({
    event: v.string().oneOf(['launch_funnel']),
    sessionSlug: safeSlug,
    step: v.string().oneOf(FUNNEL_STEPS),
  }),
};

export type ParsedTelemetryPayload =
  | {
      event: 'launcher_open';
      os: string;
      arch: string;
      version: string;
      authMode: string;
      ramBucket: string;
    }
  | {
      event: 'session_launch';
      sessionSlug: string;
      mcVersion: string;
      loader: string;
      authType: string;
      launchSource: string;
      discordRpcActive: boolean;
    }
  | {
      event: 'sync_result';
      success: boolean;
      durationBucket: string;
      bytesBucket: string;
    }
  | {
      event: 'game_exit';
      status: string;
      playDurationBucket: string;
    }
  | {
      event: 'launcher_error';
      category: string;
    }
  | {
      event: 'web_page_view';
      route: string;
      locale: string;
    }
  | {
      event: 'installer_download';
      os: string;
      extension: string;
    }
  | {
      event: 'launch_funnel';
      sessionSlug: string;
      step: string;
    };

export function parseTelemetryPayload(input: unknown): ParsedTelemetryPayload {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new ValidationError('Payload télémétrie invalide');
  }
  const event = (input as Record<string, unknown>).event;
  if (typeof event !== 'string' || !(event in schemas)) {
    throw new ValidationError('Événement télémétrie inconnu');
  }
  return schemas[event as TelemetryEventName].parse(input) as ParsedTelemetryPayload;
}

export function normalizeWebRoute(rawRoute: string): string {
  const path = rawRoute.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (path === '/' || path === '/en') return '/';
  if (path === '/downloads' || path === '/en/downloads') return '/downloads';
  if (path === '/serveurs' || path === '/en/servers') return '/serveurs';
  if (path.startsWith('/serveurs/') || path.startsWith('/en/servers/')) return '/serveurs/[slug]';
  if (path.startsWith('/launch/')) return '/launch/[slug]';
  if (path === '/confidentialite' || path === '/en/privacy') return '/confidentialite';
  if (path === '/cgu' || path === '/en/terms') return '/cgu';
  if (path === '/mentions-legales' || path === '/en/legal-notice') return '/mentions-legales';
  return '/other';
}

export function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  return cleaned || 'unknown';
}

const BOT_UA_PATTERN = /bot|crawler|spider|slurp|headless|lighthouse|pingdom|uptime/i;

export function isLikelyBot(userAgent: string): boolean {
  if (!userAgent) return false;
  return BOT_UA_PATTERN.test(userAgent);
}

export function extractEphemeralClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || '0.0.0.0';
}

function utcTodayDate(now = new Date()): Date {
  return new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`);
}

export async function recordTelemetryEvent(
  payload: ParsedTelemetryPayload,
  context: { ip: string; userAgent: string },
  now = new Date(),
): Promise<void> {
  if (
    (payload.event === 'web_page_view' ||
      (payload.event === 'launch_funnel' && payload.step === 'visit')) &&
    isLikelyBot(context.userAgent)
  ) {
    return;
  }

  const date = utcTodayDate(now);

  switch (payload.event) {
    case 'launcher_open': {
      const isUnique = checkAndMarkDailyUnique(
        'launcher',
        `${context.ip}|${payload.os}|${payload.arch}|${payload.version}`,
        now,
      );
      await prisma.$transaction([
        prisma.telemetryDailyOverview.upsert({
          where: { date },
          update: {
            launcherOpens: { increment: 1 },
            ...(isUnique ? { launcherUniqueUsers: { increment: 1 } } : {}),
          },
          create: {
            date,
            launcherOpens: 1,
            launcherUniqueUsers: isUnique ? 1 : 0,
          },
        }),
        prisma.telemetryLauncherOpen.upsert({
          where: {
            date_os_arch_version_authMode_ramBucket: {
              date,
              os: payload.os,
              arch: payload.arch,
              version: payload.version,
              authMode: payload.authMode,
              ramBucket: payload.ramBucket,
            },
          },
          update: { count: { increment: 1 } },
          create: {
            date,
            os: payload.os,
            arch: payload.arch,
            version: payload.version,
            authMode: payload.authMode,
            ramBucket: payload.ramBucket,
            count: 1,
          },
        }),
      ]);
      return;
    }

    case 'session_launch': {
      const slug = sanitizeSlug(payload.sessionSlug);
      const isUniquePlayer = checkAndMarkDailyUnique(
        `session:${slug}`,
        `${context.ip}|${payload.authType}|${payload.mcVersion}`,
        now,
      );
      await prisma.$transaction([
        prisma.telemetryDailyOverview.upsert({
          where: { date },
          update: { gameLaunches: { increment: 1 } },
          create: { date, gameLaunches: 1 },
        }),
        prisma.telemetrySessionLaunch.upsert({
          where: {
            date_sessionSlug_mcVersion_loader_authType_launchSource_discordRpcActive: {
              date,
              sessionSlug: slug,
              mcVersion: payload.mcVersion,
              loader: payload.loader,
              authType: payload.authType,
              launchSource: payload.launchSource,
              discordRpcActive: payload.discordRpcActive,
            },
          },
          update: {
            count: { increment: 1 },
            ...(isUniquePlayer ? { uniquePlayers: { increment: 1 } } : {}),
          },
          create: {
            date,
            sessionSlug: slug,
            mcVersion: payload.mcVersion,
            loader: payload.loader,
            authType: payload.authType,
            launchSource: payload.launchSource,
            discordRpcActive: payload.discordRpcActive,
            count: 1,
            uniquePlayers: isUniquePlayer ? 1 : 0,
          },
        }),
      ]);
      return;
    }

    case 'sync_result': {
      await prisma.$transaction([
        prisma.telemetryDailyOverview.upsert({
          where: { date },
          update: payload.success
            ? { syncSuccess: { increment: 1 } }
            : { syncFail: { increment: 1 } },
          create: {
            date,
            syncSuccess: payload.success ? 1 : 0,
            syncFail: payload.success ? 0 : 1,
          },
        }),
        prisma.telemetrySyncResult.upsert({
          where: {
            date_success_durationBucket_bytesBucket: {
              date,
              success: payload.success,
              durationBucket: payload.durationBucket,
              bytesBucket: payload.bytesBucket,
            },
          },
          update: { count: { increment: 1 } },
          create: {
            date,
            success: payload.success,
            durationBucket: payload.durationBucket,
            bytesBucket: payload.bytesBucket,
            count: 1,
          },
        }),
      ]);
      return;
    }

    case 'game_exit': {
      await prisma.$transaction([
        prisma.telemetryDailyOverview.upsert({
          where: { date },
          update:
            payload.status === 'normal'
              ? { gameExitsNormal: { increment: 1 } }
              : { gameExitsCrash: { increment: 1 } },
          create: {
            date,
            gameExitsNormal: payload.status === 'normal' ? 1 : 0,
            gameExitsCrash: payload.status === 'crash' ? 1 : 0,
          },
        }),
        prisma.telemetryGameExit.upsert({
          where: {
            date_status_playDurationBucket: {
              date,
              status: payload.status,
              playDurationBucket: payload.playDurationBucket,
            },
          },
          update: { count: { increment: 1 } },
          create: {
            date,
            status: payload.status,
            playDurationBucket: payload.playDurationBucket,
            count: 1,
          },
        }),
      ]);
      return;
    }

    case 'launcher_error': {
      await prisma.telemetryLauncherError.upsert({
        where: { date_category: { date, category: payload.category } },
        update: { count: { increment: 1 } },
        create: { date, category: payload.category, count: 1 },
      });
      return;
    }

    case 'web_page_view': {
      const route = normalizeWebRoute(payload.route);
      const isUnique = checkAndMarkDailyUnique('web', `${context.ip}|${context.userAgent}`, now);
      await prisma.$transaction([
        prisma.telemetryDailyOverview.upsert({
          where: { date },
          update: {
            webPageViews: { increment: 1 },
            ...(isUnique ? { webUniqueVisitors: { increment: 1 } } : {}),
          },
          create: {
            date,
            webPageViews: 1,
            webUniqueVisitors: isUnique ? 1 : 0,
          },
        }),
        prisma.telemetryWebPageView.upsert({
          where: { date_route_locale: { date, route, locale: payload.locale } },
          update: { count: { increment: 1 } },
          create: { date, route, locale: payload.locale, count: 1 },
        }),
      ]);
      return;
    }

    case 'installer_download': {
      await prisma.$transaction([
        prisma.telemetryDailyOverview.upsert({
          where: { date },
          update: { installerDownloads: { increment: 1 } },
          create: { date, installerDownloads: 1 },
        }),
        prisma.telemetryInstallerDownload.upsert({
          where: {
            date_os_extension: { date, os: payload.os, extension: payload.extension },
          },
          update: { count: { increment: 1 } },
          create: { date, os: payload.os, extension: payload.extension, count: 1 },
        }),
      ]);
      return;
    }

    case 'launch_funnel': {
      const slug = sanitizeSlug(payload.sessionSlug);
      await prisma.telemetryLaunchFunnel.upsert({
        where: {
          date_sessionSlug_step: { date, sessionSlug: slug, step: payload.step },
        },
        update: { count: { increment: 1 } },
        create: { date, sessionSlug: slug, step: payload.step, count: 1 },
      });
      return;
    }
  }
}
