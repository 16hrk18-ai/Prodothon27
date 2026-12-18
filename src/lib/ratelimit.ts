/**
 * Tiny in-memory sliding-window rate limiter (per process).
 * Fine for the dev adapter and single-instance hosting. For multi-instance
 * production use a shared store (Redis/Upstash/provider edge rate limiting).
 */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    buckets.forEach((v, k) => {
      if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
    });
  }
  return true;
}

export function clientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  return (xf ? xf.split(",")[0].trim() : req.headers.get("x-real-ip")) || "unknown";
}
