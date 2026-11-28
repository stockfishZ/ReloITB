import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { loadEnv, type AppEnv } from "./config/env.js";
import { openDatabase } from "./db/database.js";
import { initSchema } from "./db/schema.js";
import { seedIfEmpty } from "./db/seed.js";
import { deviceSession } from "./middleware/deviceSession.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { createAdminRouter } from "./modules/admin/admin.routes.js";
import { createClaimsRouter } from "./modules/claims/claims.routes.js";
import { createConfigRouter } from "./modules/config/config.routes.js";
import { createEducationRouter } from "./modules/education/education.routes.js";
import { createEventsRouter } from "./modules/events/events.routes.js";
import { createHealthRouter } from "./modules/health/health.routes.js";
import { createImpactRouter } from "./modules/impact/impact.routes.js";
import { createRecipesRouter } from "./modules/recipes/recipes.routes.js";
import { createSurplusRouter } from "./modules/surplus/surplus.routes.js";
import { SseHub } from "./realtime/sseHub.js";

export interface CreateAppOptions {
  env?: AppEnv;
  db?: DatabaseSync;
  sseHub?: SseHub;
}

export interface AppInstance {
  app: Express;
  db: DatabaseSync;
  sseHub: SseHub;
  env: AppEnv;
}

export function createApp(options: CreateAppOptions = {}): AppInstance {
  const env = options.env ?? loadEnv();
  const db = options.db ?? openDatabase(env.DB_PATH);
  const sseHub = options.sseHub ?? new SseHub();

  initSchema(db);
  seedIfEmpty(db, env);

  const app = express();
  app.disable("x-powered-by");

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" }
    })
  );

  const corsOrigin =
    env.CORS_ORIGINS === "*"
      ? true
      : env.CORS_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean);

  app.use(
    cors({
      origin: corsOrigin,
      credentials: true,
      exposedHeaders: ["X-Device-Id"]
    })
  );

  app.use(express.json({ limit: "5mb" }));
  app.use(deviceSession);

  const api = express.Router();
  api.use(createHealthRouter(db, sseHub));
  api.use(createConfigRouter(db, env));
  api.use(createImpactRouter(db));
  api.use(createSurplusRouter(db, env, sseHub));
  api.use(createClaimsRouter(db, env, sseHub));
  api.use(createRecipesRouter(db, env, sseHub));
  api.use(createEducationRouter(db, env, sseHub));
  api.use(createAdminRouter(db, env, sseHub));
  api.use(createEventsRouter(db, sseHub));

  app.use("/api/v1", api);

  if (env.SERVE_STATIC_DIR) {
    const resolvedStatic = path.resolve(env.SERVE_STATIC_DIR);
    if (fs.existsSync(resolvedStatic)) {
      app.use(express.static(resolvedStatic));
      const indexHtml = path.join(resolvedStatic, "index.html");
      if (fs.existsSync(indexHtml)) {
        app.use((req, res, next) => {
          if (req.method === "GET" && !req.path.startsWith("/api/")) {
            res.sendFile(indexHtml);
            return;
          }
          next();
        });
      }
    }
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return { app, db, sseHub, env };
}
