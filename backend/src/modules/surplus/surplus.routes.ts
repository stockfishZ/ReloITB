import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import type { AppEnv } from "../../config/env.js";
import { extractPresenterPin, isValidPresenterPin } from "../../middleware/presenterAuth.js";
import { createRateLimiter } from "../../middleware/rateLimit.js";
import { validateRequest, type ValidatedData } from "../../middleware/validate.js";
import type { SseHub } from "../../realtime/sseHub.js";
import {
  createSurplusPost,
  getSurplusPostById,
  listSurplusPosts
} from "./surplus.service.js";

const listQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z
    .enum(["Semua", "Makanan Matang", "Snack", "Bahan Segar"])
    .optional(),
  availableOnly: z
    .enum(["true", "false", "1", "0"])
    .optional()
    .transform((v) => v === "true" || v === "1"),
  priceType: z.enum(["all", "gratis", "tebus"]).optional(),
  includeHidden: z
    .enum(["true", "false", "1", "0"])
    .optional()
    .transform((v) => v === "true" || v === "1")
});

const idParamSchema = z.object({
  id: z.string().trim().min(1)
});

const nullableNumberInRange = (min: number, max: number, label: string) =>
  z
    .preprocess((val) => {
      if (val === undefined || val === null || val === "") return null;
      return typeof val === "number" ? val : Number(val);
    }, z.number({ error: `${label} harus berupa angka.` }).min(min).max(max).nullable())
    .optional();

const createSurplusBodySchema = z
  .object({
    title: z.string().trim().min(3, "Nama makanan minimal 3 karakter.").max(120),
    vendor: z.string().trim().min(2, "Nama penyedia minimal 2 karakter.").max(100),
    category: z.enum(["Makanan Matang", "Snack", "Bahan Segar"]),
    priceType: z.enum(["gratis", "tebus"]),
    priceAmount: z.coerce.number().int().min(0).max(50000).optional(),
    portions: z.coerce.number().int().min(1, "Minimal 1 porsi.").max(200),
    gramsPerPortion: z.coerce.number().int().min(50).max(5000).optional(),
    estimatedRetailValueRp: z.coerce.number().int().min(0).max(500000).optional(),
    pickupWindow: z.string().trim().min(3, "Jam pengambilan wajib diisi.").max(80),
    location: z.string().trim().min(4, "Lokasi pengambilan wajib diisi.").max(200),
    latitude: nullableNumberInRange(-90, 90, "Latitude"),
    longitude: nullableNumberInRange(-180, 180, "Longitude"),
    mapsUrl: z
      .string()
      .trim()
      .max(500)
      .refine(
        (v) => v === "" || v.startsWith("http://") || v.startsWith("https://"),
        { message: "Tautan Google Maps harus menggunakan http:// atau https://." }
      )
      .nullable()
      .optional(),
    whatsapp: z.string().trim().min(8, "Nomor WhatsApp wajib diisi.").max(25),
    description: z.string().trim().min(5, "Deskripsi singkat wajib diisi.").max(600),
    photoUrl: z
      .string()
      .trim()
      .max(2_000_000)
      .refine(
        (v) =>
          v === "" ||
          v.startsWith("data:image/") ||
          v.startsWith("http://") ||
          v.startsWith("https://") ||
          v.startsWith("assets/"),
        { message: "Format foto tidak valid." }
      )
      .nullable()
      .optional(),
    isCampusEvent: z.boolean().optional().default(false),
    safetyChecks: z
      .object({
        untouchedExcess: z.literal(true, {
          error: "Wajib menyetujui bahwa makanan adalah stok berlebih belum tersentuh konsumen."
        }),
        hygienicAndSafe: z.literal(true, {
          error: "Wajib menyetujui pemeriksaan aroma, rasa, tampilan, suhu, dan penyimpanan higienis."
        }),
        halalAndWithinWindow: z.literal(true, {
          error: "Wajib menyetujui bahwa makanan halal dan aman dikonsumsi sebelum batas jam ambil."
        })
      })
      .optional()
  })
  .superRefine((data, ctx) => {
    if (data.priceType === "tebus") {
      if (data.priceAmount === undefined || data.priceAmount < 1000) {
        ctx.addIssue({
          code: "custom",
          path: ["priceAmount"],
          message: "Untuk Tebus Murah, isi nominal harga minimal Rp 1.000."
        });
      }
    }
  });

type ListQuery = z.infer<typeof listQuerySchema>;
type IdParam = z.infer<typeof idParamSchema>;
type CreateSurplusBody = z.infer<typeof createSurplusBodySchema>;

export function createSurplusRouter(
  db: DatabaseSync,
  env: AppEnv,
  sseHub: SseHub
): Router {
  const router = Router();
  const postLimiter = createRateLimiter({ windowMs: 60_000, max: 30 });

  router.get(
    "/surplus",
    validateRequest({ query: listQuerySchema }),
    (req, res) => {
      const { query } = res.locals.validated as ValidatedData<unknown, ListQuery>;
      const canSeeHidden =
        query.includeHidden && isValidPresenterPin(extractPresenterPin(req), env.PRESENTER_PIN);

      const posts = listSurplusPosts(db, env, {
        q: query.q,
        category: query.category,
        availableOnly: query.availableOnly,
        priceType: query.priceType,
        includeHidden: canSeeHidden
      });

      res.json({
        ok: true,
        data: posts,
        meta: { total: posts.length }
      });
    }
  );

  router.get(
    "/surplus/:id",
    validateRequest({ params: idParamSchema }),
    (req, res) => {
      const { params } = res.locals.validated as ValidatedData<unknown, unknown, IdParam>;
      const isAdmin = isValidPresenterPin(extractPresenterPin(req), env.PRESENTER_PIN);
      const post = getSurplusPostById(db, env, params.id, isAdmin);
      res.json({
        ok: true,
        data: post
      });
    }
  );

  router.post(
    "/surplus",
    postLimiter,
    validateRequest({ body: createSurplusBodySchema }),
    (_req, res) => {
      const { body } = res.locals.validated as ValidatedData<CreateSurplusBody>;
      const deviceId = String(res.locals.deviceId);
      const created = createSurplusPost(db, env, body, deviceId);

      sseHub.broadcast("surplus.created", { post: created });

      res.status(201).json({
        ok: true,
        data: created
      });
    }
  );

  return router;
}
