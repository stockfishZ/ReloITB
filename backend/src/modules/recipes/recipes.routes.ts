import { Router } from "express";
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import type { AppEnv } from "../../config/env.js";
import { createRateLimiter } from "../../middleware/rateLimit.js";
import { validateRequest, type ValidatedData } from "../../middleware/validate.js";
import type { SseHub } from "../../realtime/sseHub.js";
import {
  getRecipeById,
  listCookLogs,
  listIngredients,
  listRecipes,
  logRecipeCook
} from "./recipes.service.js";

const ingredientsQuerySchema = z.object({
  q: z.string().trim().max(100).optional()
});

const recipesQuerySchema = z.object({
  ingredients: z
    .string()
    .trim()
    .max(300)
    .optional()
    .transform((v) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : [])),
  method: z.string().trim().max(40).optional(),
  cookbook: z.string().trim().max(40).optional(),
  q: z.string().trim().max(100).optional()
});

const recipeParamsSchema = z.object({
  id: z.string().trim().min(1)
});

const recipeDetailQuerySchema = z.object({
  ingredients: z
    .string()
    .trim()
    .max(300)
    .optional()
    .transform((v) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []))
});

const cookBodySchema = z
  .object({
    servings: z.coerce.number().int().min(1).max(6).optional()
  })
  .default({});

type IngredientsQuery = z.infer<typeof ingredientsQuerySchema>;
type RecipesQuery = z.infer<typeof recipesQuerySchema>;
type RecipeParams = z.infer<typeof recipeParamsSchema>;
type RecipeDetailQuery = z.infer<typeof recipeDetailQuerySchema>;
type CookBody = z.infer<typeof cookBodySchema>;

export function createRecipesRouter(
  db: DatabaseSync,
  env: AppEnv,
  sseHub: SseHub
): Router {
  const router = Router();
  const cookLimiter = createRateLimiter({ windowMs: 60_000, max: 30 });

  router.get(
    "/ingredients",
    validateRequest({ query: ingredientsQuerySchema }),
    (_req, res) => {
      const { query } = res.locals.validated as ValidatedData<unknown, IngredientsQuery>;
      res.json({
        ok: true,
        data: listIngredients(db, query.q)
      });
    }
  );

  router.get(
    "/recipes",
    validateRequest({ query: recipesQuerySchema }),
    (_req, res) => {
      const { query } = res.locals.validated as ValidatedData<unknown, RecipesQuery>;
      const recipes = listRecipes(db, env, query);
      res.json({
        ok: true,
        data: recipes,
        meta: { total: recipes.length }
      });
    }
  );

  // Registered before /recipes/:id so "cook-logs" is never treated as a recipe id
  router.get("/recipes/cook-logs", (_req, res) => {
    const deviceId = String(res.locals.deviceId);
    const logs = listCookLogs(db, deviceId);
    res.json({
      ok: true,
      data: logs,
      meta: { total: logs.length }
    });
  });

  router.get(
    "/recipes/:id",
    validateRequest({ params: recipeParamsSchema, query: recipeDetailQuerySchema }),
    (_req, res) => {
      const { params, query } = res.locals.validated as ValidatedData<
        unknown,
        RecipeDetailQuery,
        RecipeParams
      >;
      res.json({
        ok: true,
        data: getRecipeById(db, env, params.id, query.ingredients)
      });
    }
  );

  router.post(
    "/recipes/:id/cook",
    cookLimiter,
    validateRequest({ params: recipeParamsSchema, body: cookBodySchema }),
    (_req, res) => {
      const { params, body } = res.locals.validated as ValidatedData<
        CookBody,
        unknown,
        RecipeParams
      >;
      const deviceId = String(res.locals.deviceId);
      const result = logRecipeCook(db, env, params.id, deviceId, body.servings);

      sseHub.broadcast("recipe.cooked", {
        recipeId: result.cookLog.recipeId,
        recipeTitle: result.cookLog.recipeTitle,
        servings: result.cookLog.servings
      });
      sseHub.broadcast("impact.updated", { impact: result.impact });

      res.status(201).json({
        ok: true,
        data: result
      });
    }
  );

  return router;
}
