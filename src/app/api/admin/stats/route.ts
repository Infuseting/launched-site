import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/middleware';
import { getAdminStats } from '@/lib/telemetry/stats-query';

export const dynamic = 'force-dynamic';

const ALLOWED_DAYS = new Set([7, 14, 30, 90]);

export async function GET(request: Request) {
  return withAdmin(request, async () => {
    const url = new URL(request.url);
    const rawDays = Number(url.searchParams.get('days') ?? '30');
    const days = ALLOWED_DAYS.has(rawDays) ? rawDays : 30;

    const stats = await getAdminStats(days);
    return NextResponse.json(stats);
  });
}
