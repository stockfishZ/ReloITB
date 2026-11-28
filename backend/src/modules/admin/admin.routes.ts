import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import type { AppEnv } from "../../config/env.js";
import { resetDemoData } from "../../db/seed.js";
import { requirePresenterPin } from "../../middleware/presenterAuth.js";
import { validateRequest, type ValidatedData } from "../../middleware/validate.js";
import type { SseHub } from "../../realtime/sseHub.js";
import { getAppConfig, setConfigValue } from "../config/config.service.js";
import { getAnalyticsSummary, getImpactSummary } from "../impact/impact.service.js";
import {
  deleteSurplusPostAdmin,
  listSurplusPosts,
  updateSurplusPostAdmin
} from "../surplus/surplus.service.js";

const demoResetBodySchema = z
  .object({
    resetConfig: z.boolean().optional()
  })
  .default({});

const httpUrlSchema = z
  .string()
  .trim()
  .url("Format URL tidak valid.")
  .refine((u) => u.startsWith("http://") || u.startsWith("https://"), {
    message: "URL harus menggunakan http:// atau https://"
  });

const updateConfigBodySchema = z
  .object({
    googleFormUrl: httpUrlSchema.optional(),
    publicAppUrl: httpUrlSchema.optional()
  })
  .refine((v) => v.googleFormUrl !== undefined || v.publicAppUrl !== undefined, {
    message: "Minimal satu konfigurasi (googleFormUrl atau publicAppUrl) harus diisi."
  });

const surplusIdParamSchema = z.object({
  id: z.string().trim().min(1)
});

const patchSurplusBodySchema = z.object({
  portionsLeft: z.coerce.number().int().min(0).max(500).optional(),
  status: z.enum(["active", "hidden"]).optional(),
  pickupWindow: z.string().trim().min(3).max(80).optional(),
  location: z.string().trim().min(4).max(200).optional(),
  description: z.string().trim().min(5).max(600).optional()
});

const exportQuerySchema = z.object({
  format: z.enum(["json", "csv"]).default("json")
});

type DemoResetBody = z.infer<typeof demoResetBodySchema>;
type UpdateConfigBody = z.infer<typeof updateConfigBodySchema>;
type SurplusIdParam = z.infer<typeof surplusIdParamSchema>;
type PatchSurplusBody = z.infer<typeof patchSurplusBodySchema>;
type ExportQuery = z.infer<typeof exportQuerySchema>;

function csvEscape(val: unknown): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function createAdminRouter(
  db: DatabaseSync,
  env: AppEnv,
  sseHub: SseHub
): Router {
  const router = Router();
  const pinGuard = requirePresenterPin(env.PRESENTER_PIN);

  router.post("/admin/verify-pin", pinGuard, (_req, res) => {
    res.json({
      ok: true,
      data: { valid: true }
    });
  });

  router.post(
    "/admin/demo-reset",
    pinGuard,
    validateRequest({ body: demoResetBodySchema }),
    (_req, res) => {
      const { body } = res.locals.validated as ValidatedData<DemoResetBody>;
      resetDemoData(db, env, { resetConfig: body.resetConfig });

      const impact = getImpactSummary(db);
      const posts = listSurplusPosts(db, env, {});
      const resetAt = new Date().toISOString();

      sseHub.broadcast("demo.reset", { impact, postsCount: posts.length, resetAt });
      sseHub.broadcast("impact.updated", { impact });

      res.json({
        ok: true,
        data: {
          impact,
          postsCount: posts.length,
          resetAt
        }
      });
    }
  );

  router.patch(
    "/admin/config",
    pinGuard,
    validateRequest({ body: updateConfigBodySchema }),
    (_req, res) => {
      const { body } = res.locals.validated as ValidatedData<UpdateConfigBody>;
      if (body.googleFormUrl !== undefined) {
        setConfigValue(db, "google_form_url", body.googleFormUrl);
      }
      if (body.publicAppUrl !== undefined) {
        setConfigValue(db, "public_app_url", body.publicAppUrl);
      }

      const config = getAppConfig(db, env);
      sseHub.broadcast("config.updated", { config });

      res.json({
        ok: true,
        data: config
      });
    }
  );

  router.patch(
    "/admin/surplus/:id",
    pinGuard,
    validateRequest({ params: surplusIdParamSchema, body: patchSurplusBodySchema }),
    (_req, res) => {
      const { params, body } = res.locals.validated as ValidatedData<
        PatchSurplusBody,
        unknown,
        SurplusIdParam
      >;
      const updated = updateSurplusPostAdmin(db, env, params.id, body);
      sseHub.broadcast("surplus.updated", { post: updated });

      res.json({
        ok: true,
        data: updated
      });
    }
  );

  router.delete(
    "/admin/surplus/:id",
    pinGuard,
    validateRequest({ params: surplusIdParamSchema }),
    (_req, res) => {
      const { params } = res.locals.validated as ValidatedData<unknown, unknown, SurplusIdParam>;
      deleteSurplusPostAdmin(db, params.id);
      const impact = getImpactSummary(db);

      sseHub.broadcast("surplus.deleted", { id: params.id });
      sseHub.broadcast("impact.updated", { impact });

      res.json({
        ok: true,
        data: { deleted: true, id: params.id, impact }
      });
    }
  );

  router.get(
    "/admin/export",
    pinGuard,
    validateRequest({ query: exportQuerySchema }),
    (_req, res) => {
      const { query } = res.locals.validated as ValidatedData<unknown, ExportQuery>;
      const summary = getAnalyticsSummary(db);

      const claims = db
        .prepare(
          `SELECT code, title_snapshot, vendor_snapshot, portions, grams_saved, money_saved_rp, user_name, status, created_at
           FROM claims ORDER BY created_at DESC`
        )
        .all() as Array<Record<string, unknown>>;

      const cookLogs = db
        .prepare(
          `SELECT id, recipe_id, recipe_title_snapshot, servings, grams_saved, money_saved_rp, created_at
           FROM cook_logs ORDER BY created_at DESC`
        )
        .all() as Array<Record<string, unknown>>;

      const userPosts = db
        .prepare(
          `SELECT id, title, vendor, category, price_type, price_amount, portions_left, total_portions, status, created_at
           FROM surplus_posts WHERE is_seed = 0 ORDER BY created_at DESC`
        )
        .all() as Array<Record<string, unknown>>;

      if (query.format === "csv") {
        const lines: string[] = [
          "record_type,id_or_code,title,vendor_or_recipe,portions_or_servings,grams_saved,money_saved_rp,status,created_at"
        ];

        for (const c of claims) {
          lines.push(
            [
              "claim",
              c.code,
              c.title_snapshot,
              c.vendor_snapshot,
              c.portions,
              c.grams_saved,
              c.money_saved_rp,
              c.status,
              c.created_at
            ]
              .map(csvEscape)
              .join(",")
          );
        }

        for (const log of cookLogs) {
          lines.push(
            [
              "cook_log",
              log.id,
              log.recipe_title_snapshot,
              log.recipe_id,
              log.servings,
              log.grams_saved,
              log.money_saved_rp,
              "cooked",
              log.created_at
            ]
              .map(csvEscape)
              .join(",")
          );
        }

        for (const post of userPosts) {
          lines.push(
            [
              "user_surplus_post",
              post.id,
              post.title,
              post.vendor,
              `${post.portions_left}/${post.total_portions}`,
              0,
              post.price_amount,
              post.status,
              post.created_at
            ]
              .map(csvEscape)
              .join(",")
          );
        }

        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="reloitb-export.csv"'
        );
        res.send(lines.join("\n"));
        return;
      }

      res.json({
        ok: true,
        data: {
          exportedAt: new Date().toISOString(),
          summary,
          claims: claims.map((c) => ({ ...c })),
          cookLogs: cookLogs.map((l) => ({ ...l })),
          userPosts: userPosts.map((p) => ({ ...p }))
        }
      });
    }
  );

  return router;
}
