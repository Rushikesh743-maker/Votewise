// Lightweight per-session rate limiter (sliding window). Used to throttle
// chatbot calls so a buggy loop or abuse can't burn through the API quota.
// Persists timestamps in sessionStorage so a refresh doesn't reset the window.

export interface RateLimitConfig {
  /** Unique key for this limiter (e.g. "chat"). */
  key: string;
  /** Maximum allowed events within the window. */
  max: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

interface Snapshot {
  /** Whether the action is allowed. */
  ok: boolean;
  /** Seconds until the next slot frees up (0 if ok). */
  retryAfterSec: number;
  /** How many calls remain in the current window. */
  remaining: number;
}

function readTimestamps(key: string): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(`rl:${key}`);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((n) => typeof n === "number") : [];
  } catch {
    return [];
  }
}

function writeTimestamps(key: string, ts: number[]) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(`rl:${key}`, JSON.stringify(ts));
  } catch { /* storage full / disabled */ }
}

/** Check (without consuming) whether a call is allowed. */
export function checkRateLimit(cfg: RateLimitConfig): Snapshot {
  const now = Date.now();
  const cutoff = now - cfg.windowMs;
  const recent = readTimestamps(cfg.key).filter((t) => t > cutoff);
  if (recent.length < cfg.max) {
    return { ok: true, retryAfterSec: 0, remaining: cfg.max - recent.length };
  }
  const oldest = recent[0];
  const retryMs = oldest + cfg.windowMs - now;
  return { ok: false, retryAfterSec: Math.max(1, Math.ceil(retryMs / 1000)), remaining: 0 };
}

/** Record a call. Call this AFTER checkRateLimit() returns ok. */
export function recordCall(cfg: RateLimitConfig): void {
  const now = Date.now();
  const cutoff = now - cfg.windowMs;
  const recent = readTimestamps(cfg.key).filter((t) => t > cutoff);
  recent.push(now);
  writeTimestamps(cfg.key, recent);
}
