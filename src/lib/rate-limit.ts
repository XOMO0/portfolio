type RateBucket = {
  timestamps: number[];
};

const buckets = new Map<string, RateBucket>();
const ONE_HOUR_MS = 60 * 60 * 1000;
const COOLDOWN_MS = 30 * 1000;
const MAX_PER_HOUR = 5;

export function checkInMemoryRateLimit(
  key: string,
  nowMs = Date.now(),
): { allowed: true } | { allowed: false; message: string } {
  // Periodic pruning when map grows
  if (buckets.size > 500) {
    for (const [k, entry] of buckets.entries()) {
      const fresh = entry.timestamps.filter((t) => nowMs - t < ONE_HOUR_MS);
      if (fresh.length === 0) buckets.delete(k);
      else entry.timestamps = fresh;
    }
  }

  const current = buckets.get(key) ?? { timestamps: [] };
  const recentHour = current.timestamps.filter((t) => nowMs - t < ONE_HOUR_MS);
  const last = recentHour[recentHour.length - 1];

  if (last !== undefined && nowMs - last < COOLDOWN_MS) {
    return { allowed: false, message: "Please wait a moment before sending another message." };
  }
  if (recentHour.length >= MAX_PER_HOUR) {
    return { allowed: false, message: "Hourly message limit reached. Please try again later or email directly." };
  }

  recentHour.push(nowMs);
  buckets.set(key, { timestamps: recentHour });
  return { allowed: true };
}

export function resetRateLimitsForTests() {
  buckets.clear();
}

export function isValidSubmissionTiming(startedAtRaw: string | undefined, nowMs = Date.now()): boolean {
  if (!startedAtRaw) return false;
  const startedAt = Number(startedAtRaw);
  if (!Number.isFinite(startedAt) || startedAt <= 0) return false;
  const elapsed = nowMs - startedAt;
  return elapsed >= 2000 && elapsed <= 24 * ONE_HOUR_MS;
}

