import crypto from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import type { AppEnv } from "../../config/env.js";
import { AppError } from "../../middleware/errorHandler.js";
import type {
  FoodSafetyChecks,
  PriceType,
  SurplusCategory,
  SurplusPostDTO,
  SurplusStatus
} from "../../types/api.js";
import { buildSurplusShareUrl, normalizeIndonesianPhone } from "../../utils/whatsapp.js";
import { getConfigValue } from "../config/config.service.js";

const DEFAULT_GRAMS_BY_CATEGORY: Record<SurplusCategory, number> = {
  "Makanan Matang": 350,
  "Snack": 220,
  "Bahan Segar": 500
};

export const DEFAULT_PICKUP_CHECKLIST: string[] = [
  "Tunjukkan kode klaim (RLO-XXXX) ke penyedia saat tiba di lokasi.",
  "Ambil dalam rentang waktu pengambilan yang disepakati.",
  "Bawa wadah/tas guna ulang jika memungkinkan dan cek kondisi makanan sebelum disantap."
];

const DEFAULT_SAFETY_CHECKS: FoodSafetyChecks = {
  untouchedExcess: true,
  hygienicAndSafe: true,
  halalAndWithinWindow: true
};

export function parseLatLngFromMapsUrl(
  raw?: string | null
): { latitude: number; longitude: number } | null {
  if (!raw) return null;
  const text = String(raw).trim();
  if (!text) return null;
  const match =
    text.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/) ||
    text.match(/[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/) ||
    text.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (!match) return null;
  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }
  return {
    latitude: Number(latitude.toFixed(6)),
    longitude: Number(longitude.toFixed(6))
  };
}

export function buildMapsUrl(opts: {
  mapsUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  location: string;
}): string {
  const rawUrl = opts.mapsUrl ? String(opts.mapsUrl).trim() : "";
  if (rawUrl && (rawUrl.startsWith("http://") || rawUrl.startsWith("https://"))) {
    return rawUrl;
  }
  if (
    opts.latitude !== null &&
    opts.latitude !== undefined &&
    opts.longitude !== null &&
    opts.longitude !== undefined &&
    Number.isFinite(Number(opts.latitude)) &&
    Number.isFinite(Number(opts.longitude))
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${Number(opts.latitude)},${Number(opts.longitude)}`;
  }
  const loc = String(opts.location || "ITB Ganesha, Bandung").trim();
  const query = loc.toLowerCase().includes("bandung") ? loc : `${loc}, Bandung`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

const SURPLUS_SELECT_COLUMNS = `
  id, title, vendor, category, price_type, price_amount,
  portions_left, total_portions, grams_per_portion, estimated_retail_value_rp,
  pickup_window, location, latitude, longitude, maps_url, whatsapp, description,
  photo_url, is_campus_event, safety_checks_json, status, is_seed, created_at, updated_at
`;

interface SurplusPostRow {
  id: string;
  title: string;
  vendor: string;
  category: SurplusCategory;
  price_type: PriceType;
  price_amount: number;
  portions_left: number;
  total_portions: number;
  grams_per_portion: number;
  estimated_retail_value_rp: number;
  pickup_window: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  maps_url: string | null;
  whatsapp: string;
  description: string;
  photo_url: string | null;
  is_campus_event: number;
  safety_checks_json: string;
  status: SurplusStatus;
  is_seed: number;
  created_at: string;
  updated_at: string;
}

export function mapSurplusRow(row: SurplusPostRow, publicAppUrl: string): SurplusPostDTO {
  const priceType: PriceType = row.price_type === "tebus" ? "tebus" : "gratis";
  const priceAmount = Number(row.price_amount);
  const portionsLeft = Number(row.portions_left);
  const estimatedRetailValueRp = Number(row.estimated_retail_value_rp);
  const savingsPerPortionRp = Math.max(
    0,
    estimatedRetailValueRp - (priceType === "tebus" ? priceAmount : 0)
  );
  const latitude =
    row.latitude !== null && row.latitude !== undefined ? Number(row.latitude) : null;
  const longitude =
    row.longitude !== null && row.longitude !== undefined ? Number(row.longitude) : null;
  const location = String(row.location);
  const mapsUrl = buildMapsUrl({
    mapsUrl: row.maps_url,
    latitude,
    longitude,
    location
  });

  let safetyChecks: FoodSafetyChecks = { ...DEFAULT_SAFETY_CHECKS };
  try {
    const parsed = JSON.parse(String(row.safety_checks_json)) as Partial<FoodSafetyChecks>;
    if (parsed && typeof parsed === "object") {
      safetyChecks = {
        untouchedExcess: Boolean(parsed.untouchedExcess ?? true),
        hygienicAndSafe: Boolean(parsed.hygienicAndSafe ?? true),
        halalAndWithinWindow: Boolean(parsed.halalAndWithinWindow ?? true)
      };
    }
  } catch {
    // Keep default safetyChecks
  }

  const mappedBase = {
    id: String(row.id),
    title: String(row.title),
    vendor: String(row.vendor),
    category: row.category,
    priceType,
    priceAmount,
    portionsLeft,
    totalPortions: Number(row.total_portions),
    gramsPerPortion: Number(row.grams_per_portion),
    estimatedRetailValueRp,
    savingsPerPortionRp,
    pickupWindow: String(row.pickup_window),
    location,
    latitude,
    longitude,
    mapsUrl,
    whatsapp: String(row.whatsapp),
    description: String(row.description),
    photoUrl: row.photo_url ? String(row.photo_url) : null,
    isCampusEvent: Number(row.is_campus_event) === 1,
    safetyChecks,
    status: (row.status === "hidden" ? "hidden" : "active") as SurplusStatus,
    isAvailable: row.status === "active" && portionsLeft > 0,
    isSeed: Number(row.is_seed) === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };

  return {
    ...mappedBase,
    shareWhatsappUrl: buildSurplusShareUrl(mappedBase, publicAppUrl)
  };
}

export function listSurplusPosts(
  db: DatabaseSync,
  env: AppEnv,
  filters: {
    q?: string;
    category?: string;
    availableOnly?: boolean;
    priceType?: "all" | PriceType;
    includeHidden?: boolean;
  }
): SurplusPostDTO[] {
  const publicAppUrl = getConfigValue(db, "public_app_url", env.PUBLIC_APP_URL);
  const rows = db
    .prepare(
      `SELECT ${SURPLUS_SELECT_COLUMNS}
      FROM surplus_posts
      ORDER BY (CASE WHEN status = 'active' AND portions_left > 0 THEN 0 ELSE 1 END) ASC,
               created_at DESC`
    )
    .all() as unknown as SurplusPostRow[];

  const q = filters.q?.trim().toLowerCase();
  const category = filters.category?.trim();

  return rows
    .filter((row) => {
      if (!filters.includeHidden && row.status !== "active") {
        return false;
      }
      if (category && category !== "Semua" && row.category !== category) {
        return false;
      }
      if (filters.availableOnly && Number(row.portions_left) <= 0) {
        return false;
      }
      if (filters.priceType && filters.priceType !== "all" && row.price_type !== filters.priceType) {
        return false;
      }
      if (q) {
        const haystack = [row.title, row.vendor, row.location, row.description]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    })
    .map((row) => mapSurplusRow(row, publicAppUrl));
}

export function getSurplusPostById(
  db: DatabaseSync,
  env: AppEnv,
  id: string,
  includeHidden = false
): SurplusPostDTO & { pickupChecklist: string[] } {
  const publicAppUrl = getConfigValue(db, "public_app_url", env.PUBLIC_APP_URL);
  const row = db
    .prepare(
      `SELECT ${SURPLUS_SELECT_COLUMNS}
      FROM surplus_posts
      WHERE id = ?
      LIMIT 1`
    )
    .get(id) as unknown as SurplusPostRow | undefined;

  if (!row || (!includeHidden && row.status !== "active")) {
    throw new AppError(404, "SURPLUS_NOT_FOUND", "Penawaran pangan tidak ditemukan.");
  }

  return {
    ...mapSurplusRow(row, publicAppUrl),
    pickupChecklist: [...DEFAULT_PICKUP_CHECKLIST]
  };
}

export interface CreateSurplusInput {
  title: string;
  vendor: string;
  category: SurplusCategory;
  priceType: PriceType;
  priceAmount?: number;
  portions: number;
  gramsPerPortion?: number;
  estimatedRetailValueRp?: number;
  pickupWindow: string;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  mapsUrl?: string | null;
  whatsapp: string;
  description: string;
  photoUrl?: string | null;
  isCampusEvent?: boolean;
  safetyChecks?: FoodSafetyChecks;
}

export function createSurplusPost(
  db: DatabaseSync,
  env: AppEnv,
  input: CreateSurplusInput,
  deviceId: string
): SurplusPostDTO {
  const normalizedPhone = normalizeIndonesianPhone(input.whatsapp);
  if (!normalizedPhone) {
    throw new AppError(
      400,
      "INVALID_WHATSAPP",
      "Nomor WhatsApp tidak valid. Gunakan format Indonesia (mis. 0812... atau 62812...)."
    );
  }

  const priceAmount = input.priceType === "gratis" ? 0 : Number(input.priceAmount ?? 0);
  if (input.priceType === "tebus" && (priceAmount < 1000 || priceAmount > 50000)) {
    throw new AppError(
      400,
      "INVALID_PRICE",
      "Harga Tebus Murah harus antara Rp 1.000 hingga Rp 50.000."
    );
  }

  const gramsPerPortion = input.gramsPerPortion ?? DEFAULT_GRAMS_BY_CATEGORY[input.category];
  const minSuggestedRetail =
    input.priceType === "tebus" ? Math.round(priceAmount / 0.75 / 500) * 500 : 20000;
  const estimatedRetailValueRp = Math.max(
    input.estimatedRetailValueRp ?? 0,
    minSuggestedRetail
  );

  const cleanPhotoUrl =
    input.photoUrl && input.photoUrl.trim().length > 0 ? input.photoUrl.trim() : null;
  const rawMapsUrl =
    input.mapsUrl && input.mapsUrl.trim().length > 0 ? input.mapsUrl.trim() : null;
  const parsedFromUrl = parseLatLngFromMapsUrl(rawMapsUrl);
  const latitude =
    input.latitude !== undefined && input.latitude !== null
      ? Number(input.latitude)
      : (parsedFromUrl?.latitude ?? null);
  const longitude =
    input.longitude !== undefined && input.longitude !== null
      ? Number(input.longitude)
      : (parsedFromUrl?.longitude ?? null);
  const location = input.location.trim();
  const mapsUrl =
    rawMapsUrl ??
    (latitude !== null && longitude !== null
      ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
      : null);
  const safetyChecks = input.safetyChecks ?? { ...DEFAULT_SAFETY_CHECKS };

  const id = `sp-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO surplus_posts (
      id, title, vendor, category, price_type, price_amount,
      portions_left, total_portions, grams_per_portion, estimated_retail_value_rp,
      pickup_window, location, latitude, longitude, maps_url, whatsapp, description,
      photo_url, is_campus_event, safety_badges_json, safety_checks_json,
      status, is_seed, created_by_device, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, 'active', 0, ?, ?, ?)`
  ).run(
    id,
    input.title.trim(),
    input.vendor.trim(),
    input.category,
    input.priceType,
    priceAmount,
    input.portions,
    input.portions,
    gramsPerPortion,
    estimatedRetailValueRp,
    input.pickupWindow.trim(),
    location,
    latitude,
    longitude,
    mapsUrl,
    normalizedPhone,
    input.description.trim(),
    cleanPhotoUrl,
    input.isCampusEvent ? 1 : 0,
    JSON.stringify(safetyChecks),
    deviceId,
    now,
    now
  );

  const publicAppUrl = getConfigValue(db, "public_app_url", env.PUBLIC_APP_URL);
  const created = db
    .prepare(`SELECT ${SURPLUS_SELECT_COLUMNS} FROM surplus_posts WHERE id = ?`)
    .get(id) as unknown as SurplusPostRow;

  return mapSurplusRow(created, publicAppUrl);
}

export function updateSurplusPostAdmin(
  db: DatabaseSync,
  env: AppEnv,
  id: string,
  patch: {
    portionsLeft?: number;
    status?: SurplusStatus;
    pickupWindow?: string;
    location?: string;
    description?: string;
  }
): SurplusPostDTO {
  const existing = db
    .prepare(`SELECT id, total_portions FROM surplus_posts WHERE id = ? LIMIT 1`)
    .get(id) as { id: string; total_portions: number } | undefined;

  if (!existing) {
    throw new AppError(404, "SURPLUS_NOT_FOUND", "Penawaran pangan tidak ditemukan.");
  }

  const updates: string[] = [];
  const values: Array<string | number> = [];

  if (patch.portionsLeft !== undefined) {
    if (patch.portionsLeft > existing.total_portions) {
      updates.push("total_portions = ?");
      values.push(patch.portionsLeft);
    }
    updates.push("portions_left = ?");
    values.push(patch.portionsLeft);
  }
  if (patch.status !== undefined) {
    updates.push("status = ?");
    values.push(patch.status);
  }
  if (patch.pickupWindow !== undefined) {
    updates.push("pickup_window = ?");
    values.push(patch.pickupWindow.trim());
  }
  if (patch.location !== undefined) {
    updates.push("location = ?");
    values.push(patch.location.trim());
  }
  if (patch.description !== undefined) {
    updates.push("description = ?");
    values.push(patch.description.trim());
  }

  if (updates.length === 0) {
    throw new AppError(400, "NO_CHANGES", "Tidak ada perubahan yang dikirim.");
  }

  updates.push("updated_at = ?");
  values.push(new Date().toISOString());
  values.push(id);

  db.prepare(`UPDATE surplus_posts SET ${updates.join(", ")} WHERE id = ?`).run(...values);

  return getSurplusPostById(db, env, id, true);
}

export function deleteSurplusPostAdmin(db: DatabaseSync, id: string): void {
  const result = db.prepare(`DELETE FROM surplus_posts WHERE id = ?`).run(id);
  if (Number(result.changes) === 0) {
    throw new AppError(404, "SURPLUS_NOT_FOUND", "Penawaran pangan tidak ditemukan.");
  }
}
