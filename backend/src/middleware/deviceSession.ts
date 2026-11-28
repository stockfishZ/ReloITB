import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const DEVICE_COOKIE_NAME = "reloitb_device";
const VALID_DEVICE_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

function parseCookieHeader(headerValue: string | undefined): Record<string, string> {
  if (!headerValue) return {};
  const cookies: Record<string, string> = {};
  for (const part of headerValue.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(val);
    }
  }
  return cookies;
}

export function deviceSession(req: Request, res: Response, next: NextFunction): void {
  const headerId = req.header("x-device-id")?.trim();
  const cookies = parseCookieHeader(req.header("cookie"));
  const cookieId = cookies[DEVICE_COOKIE_NAME]?.trim();

  let deviceId: string | undefined;
  if (headerId && VALID_DEVICE_ID_REGEX.test(headerId)) {
    deviceId = headerId;
  } else if (cookieId && VALID_DEVICE_ID_REGEX.test(cookieId)) {
    deviceId = cookieId;
  } else {
    deviceId = `dev-${crypto.randomUUID()}`;
  }

  res.locals.deviceId = deviceId;
  res.setHeader("X-Device-Id", deviceId);
  res.cookie(DEVICE_COOKIE_NAME, deviceId, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 365 * 24 * 60 * 60 * 1000
  });

  next();
}
