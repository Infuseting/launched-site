import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api/middleware';
import { checkRateLimit } from '@/lib/rate-limit';
import {
  extractEphemeralClientIp,
  parseTelemetryPayload,
  recordTelemetryEvent,
} from '@/lib/telemetry/service';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = extractEphemeralClientIp(request);
    if (!checkRateLimit('telemetry', ip, 90, 60_000)) {
      return new NextResponse(null, { status: 429 });
    }

    const body: unknown = await request.json();
    const payload = parseTelemetryPayload(body);
    const userAgent = request.headers.get('user-agent') || '';

    await recordTelemetryEvent(payload, { ip, userAgent });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
