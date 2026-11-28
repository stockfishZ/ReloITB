import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import type { AppEnv } from "../../config/env.js";
import { validateRequest, type ValidatedData } from "../../middleware/validate.js";
import type { SseHub } from "../../realtime/sseHub.js";
import { buildSurveyPrompt } from "../config/config.service.js";
import {
  listIslamicValues,
  listPolls,
  listStorageTips,
  votePoll
} from "./education.service.js";

const storageQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(["bahan", "label"]).optional()
});

const voteParamsSchema = z.object({
  pollId: z.string().trim().min(1)
});

const voteBodySchema = z.object({
  optionId: z.string().trim().min(1, "Pilihan jawaban wajib diisi.")
});

type StorageQuery = z.infer<typeof storageQuerySchema>;
type VoteParams = z.infer<typeof voteParamsSchema>;
type VoteBody = z.infer<typeof voteBodySchema>;

export function createEducationRouter(
  db: DatabaseSync,
  env: AppEnv,
  sseHub: SseHub
): Router {
  const router = Router();

  router.get(
    "/storage-tips",
    validateRequest({ query: storageQuerySchema }),
    (_req, res) => {
      const { query } = res.locals.validated as ValidatedData<unknown, StorageQuery>;
      res.json({
        ok: true,
        data: listStorageTips(db, query)
      });
    }
  );

  router.get("/islamic-values", (_req, res) => {
    res.json({
      ok: true,
      data: listIslamicValues(db)
    });
  });

  router.get("/polls", (_req, res) => {
    const deviceId = String(res.locals.deviceId ?? "");
    res.json({
      ok: true,
      data: {
        polls: listPolls(db, deviceId),
        surveyPrompt: buildSurveyPrompt(db, env)
      }
    });
  });

  router.post(
    "/polls/:pollId/vote",
    validateRequest({ params: voteParamsSchema, body: voteBodySchema }),
    (_req, res) => {
      const { params, body } = res.locals.validated as ValidatedData<
        VoteBody,
        unknown,
        VoteParams
      >;
      const deviceId = String(res.locals.deviceId);
      const poll = votePoll(db, params.pollId, body.optionId, deviceId);

      // Broadcast aggregate poll counts without leaking device-specific choice
      const publicPolls = listPolls(db, null);
      sseHub.broadcast("poll.voted", {
        pollId: poll.id,
        polls: publicPolls
      });

      res.json({
        ok: true,
        data: {
          poll,
          surveyPrompt: buildSurveyPrompt(db, env)
        }
      });
    }
  );

  return router;
}
