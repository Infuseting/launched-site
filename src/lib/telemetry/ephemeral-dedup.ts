import crypto from 'node:crypto';

const MAX_DAILY_ENTRIES = 100_000;

let currentUtcDay = '';
let dailySalt: Buffer = crypto.randomBytes(32);
const seenToday = new Set<string>();

function utcDayKey(now: Date): string {
  return now.toISOString().slice(0, 10);
}

function ensureCurrentDay(now: Date): void {
  const day = utcDayKey(now);
  if (day !== currentUtcDay) {
    currentUtcDay = day;
    dailySalt = crypto.randomBytes(32);
    seenToday.clear();
  }
}

/**
 * Computes an ephemeral HMAC-SHA256 digest using a daily-rotated in-memory salt.
 * Neither the salt nor the resulting digest is ever persisted.
 */
export function hashDailyKey(rawInput: string, now = new Date()): string {
  ensureCurrentDay(now);
  return crypto.createHmac('sha256', dailySalt).update(rawInput).digest('hex');
}

/**
 * Returns true if this (scope, rawFingerprint) pair has not been seen yet today (UTC),
 * and records its ephemeral hash in memory for the remainder of the UTC day.
 */
export function checkAndMarkDailyUnique(
  scope: string,
  rawFingerprint: string,
  now = new Date(),
): boolean {
  ensureCurrentDay(now);
  const token = `${scope}:${hashDailyKey(`${scope}|${rawFingerprint}`, now)}`;
  if (seenToday.has(token)) {
    return false;
  }
  if (seenToday.size >= MAX_DAILY_ENTRIES) {
    const oldest = seenToday.values().next().value;
    if (oldest !== undefined) seenToday.delete(oldest);
  }
  seenToday.add(token);
  return true;
}

export function resetEphemeralDedupForTests(): void {
  currentUtcDay = '';
  dailySalt = crypto.randomBytes(32);
  seenToday.clear();
}
