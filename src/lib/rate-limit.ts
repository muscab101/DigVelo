import { headers } from "next/headers";

/**
 * Lightweight in-memory sliding-window rate limiter.
 *
 * Good enough for a single-instance deployment. For multi-region / serverless
 * scale, swap the Map for Upstash Redis (same interface).
 */
type Bucket = { count: number; resetAt: number };
const store = new Map<string, Bucket>();

// Opportunistic cleanup so the map doesn't grow unbounded.
function sweep() {
  const now = Date.now();
  for (const [k, v] of store) if (v.resetAt <= now) store.delete(k);
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: number;
}

export function rateLimit(
  key: string,
  limit = 5,
  windowMs = 60_000,
): RateLimitResult {
  const now = Date.now();
  if (Math.random() < 0.01) sweep();

  const bucket = store.get(key);
  if (!bucket || bucket.resetAt <= now) {
    const resetAt = now + windowMs;
    store.set(key, { count: 1, resetAt });
    return { success: true, remaining: limit - 1, resetAt };
  }

  bucket.count += 1;
  const success = bucket.count <= limit;
  return {
    success,
    remaining: Math.max(0, limit - bucket.count),
    resetAt: bucket.resetAt,
  };
}

/** Best-effort client IP from proxy headers. */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return h.get("x-real-ip") ?? "unknown";
}

/** Convenience: rate-limit the current request by IP + action name. */
export async function rateLimitByIp(
  action: string,
  limit = 5,
  windowMs = 60_000,
) {
  const ip = await getClientIp();
  return rateLimit(`${action}:${ip}`, limit, windowMs);
}
