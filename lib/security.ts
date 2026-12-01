import { errorJson } from "@/lib/http";

const recentRequests = new Map<string, { count: number; resetAt: number }>();

export function checkSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return null;
  try {
    const originHost = new URL(origin).host;
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const headerHost = request.headers.get("host")?.trim();
    const urlHost = new URL(request.url).host;
    const allowedHosts = new Set([forwardedHost, headerHost, urlHost].filter(Boolean));
    if (!allowedHosts.has(originHost)) {
      return errorJson("Cross-origin requests are not allowed.", 403);
    }
  } catch {
    return errorJson("Invalid request origin.", 403);
  }
  return null;
}

export function rateLimit(request: Request, key: string, limit = 12, windowMs = 60_000) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = forwarded || request.headers.get("x-real-ip") || "unknown";
  const now = Date.now();
  const identity = `${key}:${address}`;
  if (recentRequests.size > 2_000) {
    for (const [storedKey, entry] of recentRequests) {
      if (entry.resetAt <= now) recentRequests.delete(storedKey);
    }
  }
  const current = recentRequests.get(identity);

  if (!current || current.resetAt <= now) {
    recentRequests.set(identity, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (current.count >= limit) return errorJson("Too many requests. Please try again shortly.", 429);
  current.count += 1;
  return null;
}
