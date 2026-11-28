import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import type { AppEnv } from "../../config/env.js";
import { extractPresenterPin, isValidPresenterPin } from "../../middleware/presenterAuth.js";
import { createRateLimiter } from "../../middleware/rateLimit.js";
import { validateRequest, type ValidatedData } from "../../middleware/validate.js";
import type { SseHub } from "../../realtime/sseHub.js";
import {
  createClaim,
  getClaimByCode,
  listClaims,
  updateClaimStatus
} from "./claims.service.js";

const postIdParamsSchema = z.object({
  id: z.string().trim().min(1)
});

const createClaimBodySchema = z.object({
  portions: z
    .coerce
    .number()
    .int()
    .refine((v): v is 1 | 2 => v === 1 || v === 2, {
      message: "Jumlah klaim harus 1 atau 2 porsi."
    }),
  userName: z.string().trim().max(80).optional(),
  note: z.string().trim().max(200).optional(),
  confirmPickupWindow: z.literal(true, {
    error: "Wajib menyetujui pengambilan sesuai rentang jam ambil."
  })
});

const listClaimsQuerySchema = z.object({
  code: z.string().trim().max(32).optional(),
  all: z
    .enum(["true", "false", "1", "0"])
    .optional()
    .transform((v) => v === "true" || v === "1")
});

const codeParamSchema = z.object({
  code: z.string().trim().min(4).max(32)
});

const updateStatusBodySchema = z.object({
  status: z.enum(["picked_up", "cancelled"])
});

type PostIdParams = z.infer<typeof postIdParamsSchema>;
type CreateClaimBody = z.infer<typeof createClaimBodySchema>;
type ListClaimsQuery = z.infer<typeof listClaimsQuerySchema>;
type CodeParam = z.infer<typeof codeParamSchema>;
type UpdateStatusBody = z.infer<typeof updateStatusBodySchema>;

export function createClaimsRouter(
  db: DatabaseSync,
  env: AppEnv,
  sseHub: SseHub
): Router {
  const router = Router();
  const claimLimiter = createRateLimiter({ windowMs: 60_000, max: 40 });

  router.post(
    "/surplus/:id/claims",
    claimLimiter,
    validateRequest({ params: postIdParamsSchema, body: createClaimBodySchema }),
    (_req, res) => {
      const { params, body } = res.locals.validated as ValidatedData<
        CreateClaimBody,
        unknown,
        PostIdParams
      >;
      const deviceId = String(res.locals.deviceId);
      const result = createClaim(db, env, params.id, body, deviceId);

      sseHub.broadcast("claim.created", {
        postId: result.post.id,
        portionsLeft: result.post.portionsLeft,
        code: result.claim.code
      });
      sseHub.broadcast("surplus.updated", { post: result.post });
      sseHub.broadcast("impact.updated", { impact: result.impact });

      res.status(201).json({
        ok: true,
        data: result
      });
    }
  );

  router.get(
    "/claims",
    validateRequest({ query: listClaimsQuerySchema }),
    (req, res) => {
      const { query } = res.locals.validated as ValidatedData<unknown, ListClaimsQuery>;
      const deviceId = String(res.locals.deviceId);
      const isAdmin = isValidPresenterPin(extractPresenterPin(req), env.PRESENTER_PIN);

      const claims = listClaims(db, {
        deviceId,
        code: query.code,
        all: Boolean(query.all && isAdmin)
      });

      res.json({
        ok: true,
        data: claims,
        meta: { total: claims.length }
      });
    }
  );

  router.get(
    "/claims/:code",
    validateRequest({ params: codeParamSchema }),
    (_req, res) => {
      const { params } = res.locals.validated as ValidatedData<unknown, unknown, CodeParam>;
      res.json({
        ok: true,
        data: getClaimByCode(db, params.code)
      });
    }
  );

  router.patch(
    "/claims/:code/status",
    validateRequest({ params: codeParamSchema, body: updateStatusBodySchema }),
    (req, res) => {
      const { params, body } = res.locals.validated as ValidatedData<
        UpdateStatusBody,
        unknown,
        CodeParam
      >;
      const deviceId = String(res.locals.deviceId);
      const isAdmin = isValidPresenterPin(extractPresenterPin(req), env.PRESENTER_PIN);

      const result = updateClaimStatus(db, env, params.code, body.status, {
        deviceId,
        isAdmin
      });

      sseHub.broadcast("claim.status_changed", {
        code: result.claim.code,
        status: result.claim.status,
        postId: result.claim.postId
      });
      if (result.post) {
        sseHub.broadcast("surplus.updated", { post: result.post });
      }
      sseHub.broadcast("impact.updated", { impact: result.impact });

      res.json({
        ok: true,
        data: result
      });
    }
  );

  return router;
}
