import "server-only";

/** Both limits apply. A full playthrough needs at most 46 requests. */
const LIMITS = [
  { max: 12, windowMs: 60_000 },
  { max: 80, windowMs: 60 * 60_000 },
];
const LONGEST_MS = Math.max(...LIMITS.map((limit) => limit.windowMs));
const MAX_VISITORS = 5000;

/**
 * Recent request times for each visitor. This lives in memory, so each running
 * server counts separately and forgets when it restarts. That is enough to stop
 * one person draining the AI quota by accident, but not a determined attacker.
 */
const visits = new Map<string, number[]>();

function visitorOf(request: Request): string {
  // Vercel sets this header itself, so visitors cannot fake it there.
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

/** A 429 response when this visitor has asked too often, or null to carry on. */
export function rateLimit(request: Request): Response | null {
  const now = Date.now();
  const visitor = visitorOf(request);
  const recent = (visits.get(visitor) ?? []).filter((time) => now - time < LONGEST_MS);

  for (const { max, windowMs } of LIMITS) {
    const inWindow = recent.filter((time) => now - time < windowMs);
    if (inWindow.length >= max) {
      const retryAfter = Math.ceil((inWindow[inWindow.length - max] + windowMs - now) / 1000);
      return Response.json(
        { error: "Too many requests" },
        { status: 429, headers: { "Retry-After": String(retryAfter) } },
      );
    }
  }

  // Re-adding moves them to the end, so the first entry is always the quietest visitor.
  visits.delete(visitor);
  visits.set(visitor, [...recent, now]);
  if (visits.size > MAX_VISITORS) visits.delete(visits.keys().next().value ?? "");
  return null;
}
