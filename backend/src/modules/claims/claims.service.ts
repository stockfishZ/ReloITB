import crypto from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import type { AppEnv } from "../../config/env.js";
import { withTransaction } from "../../db/database.js";
import { AppError } from "../../middleware/errorHandler.js";
import type {
  ClaimDTO,
  ClaimStatus,
  ImpactSummaryDTO,
  PriceType,
  SurplusPostDTO,
  SurveyPromptDTO
} from "../../types/api.js";
import { generateUniqueClaimCode } from "../../utils/codes.js";
import { buildClaimWhatsappUrl } from "../../utils/whatsapp.js";
import { buildSurveyPrompt, getConfigValue } from "../config/config.service.js";
import { getImpactSummary } from "../impact/impact.service.js";
import {
  buildMapsUrl,
  DEFAULT_PICKUP_CHECKLIST,
  mapSurplusRow
} from "../surplus/surplus.service.js";

interface ClaimRow {
  id: string;
  code: string;
  post_id: string;
  device_id: string;
  title_snapshot: string;
  vendor_snapshot: string;
  location_snapshot: string;
  latitude_snapshot: number | null;
  longitude_snapshot: number | null;
  maps_url_snapshot: string | null;
  pickup_window_snapshot: string;
  whatsapp_snapshot: string;
  price_type_snapshot: PriceType;
  price_amount_snapshot: number;
  portions: number;
  grams_saved: number;
  money_saved_rp: number;
  user_name: string;
  note: string | null;
  status: ClaimStatus;
  created_at: string;
  updated_at: string;
}

function mapClaimRow(row: ClaimRow): ClaimDTO {
  const code = String(row.code);
  const title = String(row.title_snapshot);
  const location = String(row.location_snapshot);
  const latitude =
    row.latitude_snapshot !== null && row.latitude_snapshot !== undefined
      ? Number(row.latitude_snapshot)
      : null;
  const longitude =
    row.longitude_snapshot !== null && row.longitude_snapshot !== undefined
      ? Number(row.longitude_snapshot)
      : null;
  const mapsUrl = buildMapsUrl({
    mapsUrl: row.maps_url_snapshot,
    latitude,
    longitude,
    location
  });
  const pickupWindow = String(row.pickup_window_snapshot);
  const whatsapp = String(row.whatsapp_snapshot);
  const portions = Number(row.portions);
  const userName = String(row.user_name);
  const note = row.note ? String(row.note) : null;

  return {
    id: String(row.id),
    code,
    postId: String(row.post_id),
    title,
    vendor: String(row.vendor_snapshot),
    location,
    latitude,
    longitude,
    mapsUrl,
    pickupWindow,
    whatsapp,
    priceType: row.price_type_snapshot === "tebus" ? "tebus" : "gratis",
    priceAmount: Number(row.price_amount_snapshot),
    portions,
    gramsSaved: Number(row.grams_saved),
    moneySavedRp: Number(row.money_saved_rp),
    userName,
    note,
    status: row.status,
    pickupChecklist: [...DEFAULT_PICKUP_CHECKLIST],
    whatsappUrl: buildClaimWhatsappUrl({
      whatsapp,
      code,
      title,
      portions,
      pickupWindow,
      userName,
      note
    }),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

export function createClaim(
  db: DatabaseSync,
  env: AppEnv,
  postId: string,
  input: {
    portions: 1 | 2;
    userName?: string;
    note?: string;
    confirmPickupWindow: true;
  },
  deviceId: string
): {
  claim: ClaimDTO;
  post: SurplusPostDTO;
  impact: ImpactSummaryDTO;
  surveyPrompt: SurveyPromptDTO;
} {
  const publicAppUrl = getConfigValue(db, "public_app_url", env.PUBLIC_APP_URL);

  return withTransaction(db, () => {
    const postRow = db
      .prepare(
        `SELECT
          id, title, vendor, category, price_type, price_amount,
          portions_left, total_portions, grams_per_portion, estimated_retail_value_rp,
          pickup_window, location, latitude, longitude, maps_url, whatsapp, description,
          photo_url, is_campus_event, safety_checks_json, status, is_seed, created_at, updated_at
        FROM surplus_posts
        WHERE id = ? AND status = 'active'
        LIMIT 1`
      )
      .get(postId) as any;

    if (!postRow) {
      throw new AppError(404, "SURPLUS_NOT_FOUND", "Penawaran pangan tidak ditemukan.");
    }

    const portionsLeft = Number(postRow.portions_left);
    if (portionsLeft <= 0) {
      throw new AppError(
        409,
        "INSUFFICIENT_PORTIONS",
        "Maaf, seluruh porsi pada penawaran ini sudah habis."
      );
    }

    if (portionsLeft < input.portions) {
      throw new AppError(
        409,
        "INSUFFICIENT_PORTIONS",
        `Maaf, sisa porsi hanya ${portionsLeft} porsi lagi.`
      );
    }

    const now = new Date().toISOString();
    const newPortionsLeft = portionsLeft - input.portions;
    db.prepare(`UPDATE surplus_posts SET portions_left = ?, updated_at = ? WHERE id = ?`).run(
      newPortionsLeft,
      now,
      postId
    );

    const code = generateUniqueClaimCode(db);
    const claimId = `clm-${crypto.randomUUID().slice(0, 10)}`;
    const priceType: PriceType = postRow.price_type === "tebus" ? "tebus" : "gratis";
    const priceAmount = Number(postRow.price_amount);
    const gramsSaved = input.portions * Number(postRow.grams_per_portion);
    const savingsPerPortion = Math.max(
      0,
      Number(postRow.estimated_retail_value_rp) - (priceType === "tebus" ? priceAmount : 0)
    );
    const moneySavedRp = input.portions * savingsPerPortion;

    const cleanName =
      input.userName && input.userName.trim().length > 0
        ? input.userName.trim()
        : "Mahasiswa / Warga";
    const cleanNote = input.note && input.note.trim().length > 0 ? input.note.trim() : null;

    const latitudeSnapshot =
      postRow.latitude !== null && postRow.latitude !== undefined ? Number(postRow.latitude) : null;
    const longitudeSnapshot =
      postRow.longitude !== null && postRow.longitude !== undefined
        ? Number(postRow.longitude)
        : null;
    const mapsUrlSnapshot = buildMapsUrl({
      mapsUrl: postRow.maps_url,
      latitude: latitudeSnapshot,
      longitude: longitudeSnapshot,
      location: String(postRow.location)
    });

    db.prepare(
      `INSERT INTO claims (
        id, code, post_id, device_id,
        title_snapshot, vendor_snapshot, location_snapshot,
        latitude_snapshot, longitude_snapshot, maps_url_snapshot,
        pickup_window_snapshot, whatsapp_snapshot, price_type_snapshot, price_amount_snapshot,
        portions, grams_saved, money_saved_rp, user_name, note, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`
    ).run(
      claimId,
      code,
      postId,
      deviceId,
      String(postRow.title),
      String(postRow.vendor),
      String(postRow.location),
      latitudeSnapshot,
      longitudeSnapshot,
      mapsUrlSnapshot,
      String(postRow.pickup_window),
      String(postRow.whatsapp),
      priceType,
      priceAmount,
      input.portions,
      gramsSaved,
      moneySavedRp,
      cleanName,
      cleanNote,
      now,
      now
    );

    const claimRow = db
      .prepare(`SELECT * FROM claims WHERE id = ? LIMIT 1`)
      .get(claimId) as unknown as ClaimRow;

    const updatedPostRow = db
      .prepare(`SELECT * FROM surplus_posts WHERE id = ? LIMIT 1`)
      .get(postId) as any;

    return {
      claim: mapClaimRow(claimRow),
      post: mapSurplusRow(updatedPostRow, publicAppUrl),
      impact: getImpactSummary(db),
      surveyPrompt: buildSurveyPrompt(db, env)
    };
  });
}

export function listClaims(
  db: DatabaseSync,
  options: { deviceId: string; code?: string; all?: boolean }
): ClaimDTO[] {
  if (options.code) {
    const row = db
      .prepare(`SELECT * FROM claims WHERE UPPER(code) = UPPER(?) LIMIT 1`)
      .get(options.code.trim()) as unknown as ClaimRow | undefined;
    return row ? [mapClaimRow(row)] : [];
  }

  if (options.all) {
    const rows = db
      .prepare(`SELECT * FROM claims ORDER BY created_at DESC LIMIT 100`)
      .all() as unknown as ClaimRow[];
    return rows.map(mapClaimRow);
  }

  const rows = db
    .prepare(`SELECT * FROM claims WHERE device_id = ? ORDER BY created_at DESC LIMIT 50`)
    .all(options.deviceId) as unknown as ClaimRow[];
  return rows.map(mapClaimRow);
}

export function getClaimByCode(db: DatabaseSync, code: string): ClaimDTO {
  const row = db
    .prepare(`SELECT * FROM claims WHERE UPPER(code) = UPPER(?) LIMIT 1`)
    .get(code.trim()) as unknown as ClaimRow | undefined;

  if (!row) {
    throw new AppError(404, "CLAIM_NOT_FOUND", `Kode klaim ${code} tidak ditemukan.`);
  }
  return mapClaimRow(row);
}

export function updateClaimStatus(
  db: DatabaseSync,
  env: AppEnv,
  code: string,
  nextStatus: "picked_up" | "cancelled",
  actor: { deviceId: string; isAdmin: boolean }
): {
  claim: ClaimDTO;
  post: SurplusPostDTO | null;
  impact: ImpactSummaryDTO;
} {
  const publicAppUrl = getConfigValue(db, "public_app_url", env.PUBLIC_APP_URL);

  return withTransaction(db, () => {
    const row = db
      .prepare(`SELECT * FROM claims WHERE UPPER(code) = UPPER(?) LIMIT 1`)
      .get(code.trim()) as unknown as ClaimRow | undefined;

    if (!row) {
      throw new AppError(404, "CLAIM_NOT_FOUND", `Kode klaim ${code} tidak ditemukan.`);
    }

    if (!actor.isAdmin && String(row.device_id) !== actor.deviceId) {
      throw new AppError(
        403,
        "FORBIDDEN",
        "Anda hanya dapat mengubah status klaim milik perangkat Anda sendiri."
      );
    }

    if (row.status !== "active") {
      throw new AppError(
        409,
        "INVALID_STATUS_TRANSITION",
        `Klaim ${row.code} sudah berstatus "${row.status}" dan tidak dapat diubah lagi.`
      );
    }

    const now = new Date().toISOString();
    db.prepare(`UPDATE claims SET status = ?, updated_at = ? WHERE id = ?`).run(
      nextStatus,
      now,
      row.id
    );

    let updatedPost: SurplusPostDTO | null = null;
    if (nextStatus === "cancelled") {
      db.prepare(
        `UPDATE surplus_posts
         SET portions_left = MIN(total_portions, portions_left + ?), updated_at = ?
         WHERE id = ?`
      ).run(Number(row.portions), now, row.post_id);
    }

    const postRow = db
      .prepare(`SELECT * FROM surplus_posts WHERE id = ? LIMIT 1`)
      .get(row.post_id) as any;
    if (postRow) {
      updatedPost = mapSurplusRow(postRow, publicAppUrl);
    }

    const updatedClaimRow = db
      .prepare(`SELECT * FROM claims WHERE id = ? LIMIT 1`)
      .get(row.id) as unknown as ClaimRow;

    return {
      claim: mapClaimRow(updatedClaimRow),
      post: updatedPost,
      impact: getImpactSummary(db)
    };
  });
}
