import type { NextFunction, Request, Response } from "express";
import { AppError } from "./errorHandler.js";

interface RateLimitOptions {
  windowMs: number;
  max: number;
  enabled?: boolean;
}

export function createRateLimiter(options: RateLimitOptions) {
  const buckets = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction): void => {
    if (options.enabled === false) {
      next();
      return;
    }

    const key = String(res.locals.deviceId || req.ip || "anonymous");
    const now = Date.now();
    const cutoff = now - options.windowMs;
    const timestamps = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);

    if (timestamps.length >= options.max) {
      throw new AppError(
        429,
        "RATE_LIMITED",
        "Terlalu banyak permintaan dalam waktu singkat. Coba lagi sebentar."
      );
    }

    timestamps.push(now);
    buckets.set(key, timestamps);

    // Opportunistic cleanup to keep memory bounded
    if (buckets.size > 2000) {
      for (const [k, list] of buckets.entries()) {
        if (list.every((ts) => ts <= cutoff)) {
          buckets.delete(k);
        }
      }
    }

    next();
  };
}
