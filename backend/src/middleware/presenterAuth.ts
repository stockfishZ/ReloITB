import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "./errorHandler.js";

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function extractPresenterPin(req: Request): string | null {
  const headerPin = req.header("x-presenter-pin")?.trim();
  if (headerPin) return headerPin;

  const authHeader = req.header("authorization")?.trim();
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    return token.length > 0 ? token : null;
  }

  return null;
}

export function isValidPresenterPin(candidate: string | null, expectedPin: string): boolean {
  if (!candidate) return false;
  return crypto.timingSafeEqual(sha256(candidate), sha256(expectedPin));
}

export function requirePresenterPin(expectedPin: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const pin = extractPresenterPin(req);
    if (!isValidPresenterPin(pin, expectedPin)) {
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "PIN presenter tidak valid atau belum diisi."
      );
    }
    next();
  };
}
