import { prisma } from '@/lib/prisma';

export interface BreakdownItem {
  key: string;
  count: number;
}

export interface SessionBreakdownItem {
  sessionSlug: string;
  launches: number;
  uniquePlayersSum: number;
  mcVersion: string;
  loader: string;
}

export interface DailySeriesPoint {
  date: string;
  launcherOpens: number;
  launcherUniqueUsers: number;
  webPageViews: number;
  webUniqueVisitors: number;
  gameLaunches: number;
  installerDownloads: number;
  gameExitsNormal: number;
  gameExitsCrash: number;
  syncSuccess: number;
  syncFail: number;
}

export interface AdminStatsResponse {
  rangeDays: number;
  totals: {
    launcherOpens: number;
    launcherUniqueUsersSum: number;
    peakLauncherDau: number;
    webPageViews: number;
    webUniqueVisitorsSum: number;
    peakWebDau: number;
    installerDownloads: number;
    gameLaunches: number;
    gameExitsNormal: number;
    gameExitsCrash: number;
    crashRatePct: number;
    syncSuccess: number;
    syncFail: number;
    syncSuccessRatePct: number;
    totalErrors: number;
  };
  dailySeries: DailySeriesPoint[];
  breakdowns: {
    os: BreakdownItem[];
    arch: BreakdownItem[];
    launcherVersions: BreakdownItem[];
    authModes: BreakdownItem[];
    ramBuckets: BreakdownItem[];
    topSessions: SessionBreakdownItem[];
    mcVersions: BreakdownItem[];
    loaders: BreakdownItem[];
    authTypes: BreakdownItem[];
    launchSources: BreakdownItem[];
    discordRpc: BreakdownItem[];
    syncDurations: BreakdownItem[];
    syncBytes: BreakdownItem[];
    syncOutcomes: BreakdownItem[];
    playDurations: BreakdownItem[];
    exitStatuses: BreakdownItem[];
    errors: BreakdownItem[];
    webRoutes: BreakdownItem[];
    webLocales: BreakdownItem[];
    downloadsByOs: BreakdownItem[];
    downloadsByExt: BreakdownItem[];
    launchFunnel: {
      visit: number;
      open_launcher: number;
      download_click: number;
    };
  };
}

function addCount(map: Map<string, number>, key: string, count: number): void {
  map.set(key, (map.get(key) ?? 0) + count);
}

function toSortedBreakdown(map: Map<string, number>, limit?: number): BreakdownItem[] {
  const items = Array.from(map.entries())
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count);
  return limit ? items.slice(0, limit) : items;
}

function toOrderedBuckets(map: Map<string, number>, order: readonly string[]): BreakdownItem[] {
  return order.map((key) => ({ key, count: map.get(key) ?? 0 }));
}

export function buildDateWindow(
  rangeDays: number,
  now = new Date(),
): {
  startDate: Date;
  dayKeys: string[];
} {
  const todayUtc = new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`);
  const startDate = new Date(todayUtc);
  startDate.setUTCDate(startDate.getUTCDate() - (rangeDays - 1));

  const dayKeys: string[] = [];
  for (let i = 0; i < rangeDays; i += 1) {
    const d = new Date(startDate);
    d.setUTCDate(startDate.getUTCDate() + i);
    dayKeys.push(d.toISOString().slice(0, 10));
  }
  return { startDate, dayKeys };
}

export async function getAdminStats(rangeDays: number): Promise<AdminStatsResponse> {
  const { startDate, dayKeys } = buildDateWindow(rangeDays);

  const [
    overviews,
    launcherOpens,
    sessionLaunches,
    syncResults,
    gameExits,
    launcherErrors,
    webViews,
    downloads,
    funnelRows,
  ] = await Promise.all([
    prisma.telemetryDailyOverview.findMany({
      where: { date: { gte: startDate } },
      orderBy: { date: 'asc' },
    }),
    prisma.telemetryLauncherOpen.findMany({ where: { date: { gte: startDate } } }),
    prisma.telemetrySessionLaunch.findMany({ where: { date: { gte: startDate } } }),
    prisma.telemetrySyncResult.findMany({ where: { date: { gte: startDate } } }),
    prisma.telemetryGameExit.findMany({ where: { date: { gte: startDate } } }),
    prisma.telemetryLauncherError.findMany({ where: { date: { gte: startDate } } }),
    prisma.telemetryWebPageView.findMany({ where: { date: { gte: startDate } } }),
    prisma.telemetryInstallerDownload.findMany({ where: { date: { gte: startDate } } }),
    prisma.telemetryLaunchFunnel.findMany({ where: { date: { gte: startDate } } }),
  ]);

  const overviewByDay = new Map(overviews.map((row) => [row.date.toISOString().slice(0, 10), row]));

  let totalLauncherOpens = 0;
  let launcherUniqueUsersSum = 0;
  let peakLauncherDau = 0;
  let totalWebPageViews = 0;
  let webUniqueVisitorsSum = 0;
  let peakWebDau = 0;
  let totalInstallerDownloads = 0;
  let totalGameLaunches = 0;
  let totalGameExitsNormal = 0;
  let totalGameExitsCrash = 0;
  let totalSyncSuccess = 0;
  let totalSyncFail = 0;

  const dailySeries: DailySeriesPoint[] = dayKeys.map((date) => {
    const row = overviewByDay.get(date);
    const point: DailySeriesPoint = {
      date,
      launcherOpens: row?.launcherOpens ?? 0,
      launcherUniqueUsers: row?.launcherUniqueUsers ?? 0,
      webPageViews: row?.webPageViews ?? 0,
      webUniqueVisitors: row?.webUniqueVisitors ?? 0,
      gameLaunches: row?.gameLaunches ?? 0,
      installerDownloads: row?.installerDownloads ?? 0,
      gameExitsNormal: row?.gameExitsNormal ?? 0,
      gameExitsCrash: row?.gameExitsCrash ?? 0,
      syncSuccess: row?.syncSuccess ?? 0,
      syncFail: row?.syncFail ?? 0,
    };

    totalLauncherOpens += point.launcherOpens;
    launcherUniqueUsersSum += point.launcherUniqueUsers;
    peakLauncherDau = Math.max(peakLauncherDau, point.launcherUniqueUsers);
    totalWebPageViews += point.webPageViews;
    webUniqueVisitorsSum += point.webUniqueVisitors;
    peakWebDau = Math.max(peakWebDau, point.webUniqueVisitors);
    totalInstallerDownloads += point.installerDownloads;
    totalGameLaunches += point.gameLaunches;
    totalGameExitsNormal += point.gameExitsNormal;
    totalGameExitsCrash += point.gameExitsCrash;
    totalSyncSuccess += point.syncSuccess;
    totalSyncFail += point.syncFail;

    return point;
  });

  const osMap = new Map<string, number>();
  const archMap = new Map<string, number>();
  const versionMap = new Map<string, number>();
  const authModeMap = new Map<string, number>();
  const ramMap = new Map<string, number>();
  for (const row of launcherOpens) {
    addCount(osMap, row.os, row.count);
    addCount(archMap, row.arch, row.count);
    addCount(versionMap, row.version, row.count);
    addCount(authModeMap, row.authMode, row.count);
    addCount(ramMap, row.ramBucket, row.count);
  }

  const sessionMap = new Map<
    string,
    { launches: number; uniquePlayersSum: number; mcVersion: string; loader: string }
  >();
  const mcVersionMap = new Map<string, number>();
  const loaderMap = new Map<string, number>();
  const authTypeMap = new Map<string, number>();
  const launchSourceMap = new Map<string, number>();
  const discordRpcMap = new Map<string, number>();

  for (const row of sessionLaunches) {
    const existing = sessionMap.get(row.sessionSlug);
    if (existing) {
      existing.launches += row.count;
      existing.uniquePlayersSum += row.uniquePlayers;
    } else {
      sessionMap.set(row.sessionSlug, {
        launches: row.count,
        uniquePlayersSum: row.uniquePlayers,
        mcVersion: row.mcVersion,
        loader: row.loader,
      });
    }
    addCount(mcVersionMap, row.mcVersion, row.count);
    addCount(loaderMap, row.loader, row.count);
    addCount(authTypeMap, row.authType, row.count);
    addCount(launchSourceMap, row.launchSource, row.count);
    addCount(discordRpcMap, row.discordRpcActive ? 'Actif' : 'Inactif', row.count);
  }

  const topSessions: SessionBreakdownItem[] = Array.from(sessionMap.entries())
    .map(([sessionSlug, val]) => ({ sessionSlug, ...val }))
    .sort((a, b) => b.launches - a.launches)
    .slice(0, 15);

  const syncDurationMap = new Map<string, number>();
  const syncBytesMap = new Map<string, number>();
  const syncOutcomeMap = new Map<string, number>();
  for (const row of syncResults) {
    addCount(syncDurationMap, row.durationBucket, row.count);
    addCount(syncBytesMap, row.bytesBucket, row.count);
    addCount(syncOutcomeMap, row.success ? 'Succès' : 'Échec', row.count);
  }

  const playDurationMap = new Map<string, number>();
  const exitStatusMap = new Map<string, number>();
  for (const row of gameExits) {
    addCount(playDurationMap, row.playDurationBucket, row.count);
    addCount(exitStatusMap, row.status === 'normal' ? 'Normal' : 'Crash', row.count);
  }

  const errorMap = new Map<string, number>();
  let totalErrors = 0;
  for (const row of launcherErrors) {
    addCount(errorMap, row.category, row.count);
    totalErrors += row.count;
  }

  const webRouteMap = new Map<string, number>();
  const webLocaleMap = new Map<string, number>();
  for (const row of webViews) {
    addCount(webRouteMap, row.route, row.count);
    addCount(webLocaleMap, row.locale, row.count);
  }

  const dlOsMap = new Map<string, number>();
  const dlExtMap = new Map<string, number>();
  for (const row of downloads) {
    addCount(dlOsMap, row.os, row.count);
    addCount(dlExtMap, row.extension, row.count);
  }

  const launchFunnel = { visit: 0, open_launcher: 0, download_click: 0 };
  for (const row of funnelRows) {
    if (row.step === 'visit') launchFunnel.visit += row.count;
    else if (row.step === 'open_launcher') launchFunnel.open_launcher += row.count;
    else if (row.step === 'download_click') launchFunnel.download_click += row.count;
  }

  const totalExits = totalGameExitsNormal + totalGameExitsCrash;
  const crashRatePct =
    totalExits > 0 ? Math.round((totalGameExitsCrash / totalExits) * 1000) / 10 : 0;

  const totalSyncs = totalSyncSuccess + totalSyncFail;
  const syncSuccessRatePct =
    totalSyncs > 0 ? Math.round((totalSyncSuccess / totalSyncs) * 1000) / 10 : 100;

  return {
    rangeDays,
    totals: {
      launcherOpens: totalLauncherOpens,
      launcherUniqueUsersSum,
      peakLauncherDau,
      webPageViews: totalWebPageViews,
      webUniqueVisitorsSum,
      peakWebDau,
      installerDownloads: totalInstallerDownloads,
      gameLaunches: totalGameLaunches,
      gameExitsNormal: totalGameExitsNormal,
      gameExitsCrash: totalGameExitsCrash,
      crashRatePct,
      syncSuccess: totalSyncSuccess,
      syncFail: totalSyncFail,
      syncSuccessRatePct,
      totalErrors,
    },
    dailySeries,
    breakdowns: {
      os: toSortedBreakdown(osMap),
      arch: toSortedBreakdown(archMap),
      launcherVersions: toSortedBreakdown(versionMap, 10),
      authModes: toSortedBreakdown(authModeMap),
      ramBuckets: toOrderedBuckets(ramMap, ['<=4g', '8g', '16g', '32g+']),
      topSessions,
      mcVersions: toSortedBreakdown(mcVersionMap, 10),
      loaders: toSortedBreakdown(loaderMap),
      authTypes: toSortedBreakdown(authTypeMap),
      launchSources: toSortedBreakdown(launchSourceMap),
      discordRpc: toSortedBreakdown(discordRpcMap),
      syncDurations: toOrderedBuckets(syncDurationMap, ['<5s', '5-30s', '30s-2m', '2m+']),
      syncBytes: toOrderedBuckets(syncBytesMap, ['0', '<10mb', '10-100mb', '100mb-1gb', '1gb+']),
      syncOutcomes: toSortedBreakdown(syncOutcomeMap),
      playDurations: toOrderedBuckets(playDurationMap, ['<5m', '5-30m', '30m-2h', '2h+']),
      exitStatuses: toSortedBreakdown(exitStatusMap),
      errors: toSortedBreakdown(errorMap),
      webRoutes: toSortedBreakdown(webRouteMap),
      webLocales: toSortedBreakdown(webLocaleMap),
      downloadsByOs: toSortedBreakdown(dlOsMap),
      downloadsByExt: toSortedBreakdown(dlExtMap),
      launchFunnel,
    },
  };
}
