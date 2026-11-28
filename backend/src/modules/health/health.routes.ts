import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import type { SseHub } from "../../realtime/sseHub.js";

export function createHealthRouter(db: DatabaseSync, sseHub: SseHub): Router {
  const router = Router();

  router.get("/health", (_req, res) => {
    db.prepare("SELECT 1 AS ok").get();
    res.json({
      ok: true,
      data: {
        status: "ok",
        db: "connected",
        sseClients: sseHub.getClientCount(),
        uptimeSec: Math.round(process.uptime()),
        timestamp: new Date().toISOString()
      }
    });
  });

  return router;
}
