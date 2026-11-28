import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import type { AppEnv } from "../../config/env.js";
import { AppError } from "../../middleware/errorHandler.js";
import { validateRequest, type ValidatedData } from "../../middleware/validate.js";
import { generateQrDataUrl, generateQrSvg } from "../../utils/qr.js";
import { getAppConfig, getConfigValue } from "./config.service.js";

const qrQuerySchema = z.object({
  url: z
    .string()
    .trim()
    .max(500, "URL maksimal 500 karakter.")
    .optional(),
  format: z.enum(["json", "svg", "dataurl"]).default("json")
});

type QrQuery = z.infer<typeof qrQuerySchema>;

export function createConfigRouter(db: DatabaseSync, env: AppEnv): Router {
  const router = Router();

  router.get("/config", (_req, res) => {
    res.json({
      ok: true,
      data: getAppConfig(db, env)
    });
  });

  router.get(
    "/qr",
    validateRequest({ query: qrQuerySchema }),
    async (_req, res) => {
      const { query } = res.locals.validated as ValidatedData<unknown, QrQuery>;
      const defaultUrl = getConfigValue(db, "public_app_url", env.PUBLIC_APP_URL);
      const targetUrl = query.url && query.url.length > 0 ? query.url : defaultUrl;

      let parsed: URL;
      try {
        parsed = new URL(targetUrl);
      } catch {
        throw new AppError(400, "INVALID_URL", "Format URL untuk QR code tidak valid.");
      }

      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new AppError(
          400,
          "INVALID_URL",
          "URL untuk QR code harus menggunakan protokol http:// atau https://."
        );
      }

      if (query.format === "svg") {
        const svg = await generateQrSvg(parsed.toString());
        res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
        res.setHeader("Cache-Control", "public, max-age=300");
        res.send(svg);
        return;
      }

      if (query.format === "dataurl") {
        const dataUrl = await generateQrDataUrl(parsed.toString());
        res.json({
          ok: true,
          data: {
            url: parsed.toString(),
            dataUrl
          }
        });
        return;
      }

      const [svg, dataUrl] = await Promise.all([
        generateQrSvg(parsed.toString()),
        generateQrDataUrl(parsed.toString())
      ]);

      res.json({
        ok: true,
        data: {
          url: parsed.toString(),
          dataUrl,
          svg
        }
      });
    }
  );

  return router;
}
