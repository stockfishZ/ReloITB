import crypto from "node:crypto";
import type { DatabaseSync } from "node:sqlite";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomCodeBody(length = 4): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += CODE_ALPHABET[bytes[i]! % CODE_ALPHABET.length]!;
  }
  return out;
}

export function generateUniqueClaimCode(db: DatabaseSync): string {
  const checkStmt = db.prepare(`SELECT 1 FROM claims WHERE code = ? LIMIT 1`);
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const candidate = `RLO-${randomCodeBody(4)}`;
    const existing = checkStmt.get(candidate);
    if (!existing) {
      return candidate;
    }
  }
  return `RLO-${randomCodeBody(6)}`;
}
