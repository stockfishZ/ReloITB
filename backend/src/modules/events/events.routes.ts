import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import type { SseHub } from "../../realtime/sseHub.js";
import { getImpactSummary } from "../impact/impact.service.js";

export function createEventsRouter(db: DatabaseSync, sseHub: SseHub): Router {
  const router = Router();

  router.get("/events", (req, res) => {
    sseHub.subscribe(req, res, {
      timestamp: new Date().toISOString(),
      impact: getImpactSummary(db)
    });
  });

  return router;
}
