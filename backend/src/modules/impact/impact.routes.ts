import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import { getAnalyticsSummary, getImpactSummary } from "./impact.service.js";

export function createImpactRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get("/impact", (_req, res) => {
    res.json({
      ok: true,
      data: getImpactSummary(db)
    });
  });

  router.get("/analytics/summary", (_req, res) => {
    res.json({
      ok: true,
      data: getAnalyticsSummary(db)
    });
  });

  return router;
}
