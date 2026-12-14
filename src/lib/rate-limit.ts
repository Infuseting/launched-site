import { hashDailyKey } from '@/lib/telemetry/ephemeral-dedup';

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 20_000;

/**
 * In-memory sliding-window rate limiter keyed by an ephemeral daily-salted hash.
 * Returns true if the request is allowed, false if rate-limited.
 */
export function checkRateLimit(
  namespace: string,
  rawClientKey: string,
  limit: number,
  windowMs: number,
  nowMs = Date.now(),
): boolean {
  const key = `${namespace}:${hashDailyKey(rawClientKey, new Date(nowMs))}`;
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= nowMs) {
    if (buckets.size >= MAX_BUCKETS) {
      for (const [k, b] of buckets) {
        if (b.resetAt <= nowMs) buckets.delete(k);
        if (buckets.size < MAX_BUCKETS) break;
      }
      if (buckets.size >= MAX_BUCKETS) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey !== undefined) buckets.delete(oldestKey);
      }
    }
    buckets.set(key, { count: 1, resetAt: nowMs + windowMs });
    return true;
  }

  if (existing.count >= limit) {
    return false;
  }

  existing.count += 1;
  return true;
}

export function resetRateLimitsForTests(): void {
  buckets.clear();
}
