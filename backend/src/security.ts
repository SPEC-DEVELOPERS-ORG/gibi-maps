import { createHash, timingSafeEqual } from "node:crypto";
import type { Request } from "express";
import { rateLimit } from "express-rate-limit";
import { FRONTEND_KEY_HEADER, type ApiError } from "@gibi-maps/shared";

interface RateLimitOptions {
  readonly requestsPerMinute: number;
  readonly frontendApiKey: string | undefined;
}

/**
 * Limits how many requests one address can make per minute.
 *
 * The frontend renders pages on its server, so requests for every visitor
 * arrive from one address. A plain limit would block the whole site as soon as
 * a few people browse at once. The frontend therefore sends a secret key and
 * is not limited here. Floods of page views are for its host to limit.
 *
 * Counts live in memory, so each backend instance keeps its own. Use a shared
 * store before running more than one.
 */
export function rateLimiter({ requestsPerMinute, frontendApiKey }: RateLimitOptions) {
  return rateLimit({
    windowMs: 60_000,
    limit: requestsPerMinute,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: (req) => isFrontend(req, frontendApiKey),
    message: {
      error: { code: "rate_limited", message: "Too many requests. Try again in a minute." },
    } satisfies ApiError,
  });
}

function isFrontend(req: Request, key: string | undefined): boolean {
  const sent = req.get(FRONTEND_KEY_HEADER);
  if (!key || !sent) return false;
  // Equal-length digests and a constant-time comparison do not reveal how much
  // of a guessed key was correct.
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(sent), digest(key));
}
