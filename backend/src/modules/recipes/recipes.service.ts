import crypto from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import type { AppEnv } from "../../config/env.js";
import { INGREDIENT_GROUPS } from "../../db/seed.js";
import { AppError } from "../../middleware/errorHandler.js";
import type {
  CookbookId,
  CookLogDTO,
  CookingMethod,
  ImpactSummaryDTO,
  IngredientDTO,
  IngredientGroup,
  IsiPiringkuBreakdown,
  RecipeDTO,
  RecipeIngredientRef,
  RecipeMatchDTO,
  SurveyPromptDTO
} from "../../types/api.js";
import { buildRecipeShareUrl } from "../../utils/whatsapp.js";
import { buildSurveyPrompt, getConfigValue } from "../config/config.service.js";
import { getImpactSummary } from "../impact/impact.service.js";

interface IngredientRow {
  id: string;
  name: string;
  group_name: IngredientGroup;
}

interface RecipeRow {
  id: string;
  title: string;
  cookbook_id: CookbookId;
  cookbook_title: string;
  cookbook_note: string;
  prep_time: string;
  prep_minutes: number;
  method: CookingMethod;
  servings: number;
  ingredients_json: string;
  nutrition_tags_json: string;
  isi_piringku_json: string;
  kcal: number;
  waste_saved_grams: number;
  money_saved_rp: number;
  steps_json: string;
}

interface CookLogRow {
  id: string;
  recipe_id: string;
  recipe_title_snapshot: string;
  device_id: string;
  servings: number;
  grams_saved: number;
  money_saved_rp: number;
  created_at: string;
}

export function listIngredients(
  db: DatabaseSync,
  q?: string
): {
  items: IngredientDTO[];
  grouped: Record<IngredientGroup, IngredientDTO[]>;
} {
  const rows = db
    .prepare(`SELECT id, name, group_name FROM ingredients ORDER BY sort_order ASC`)
    .all() as unknown as IngredientRow[];

  const needle = q?.trim().toLowerCase() ?? "";

  const items: IngredientDTO[] = rows
    .map((row) => ({
      id: String(row.id),
      name: String(row.name),
      group: row.group_name
    }))
    .filter((item) => {
      if (!needle) return true;
      return (
        item.name.toLowerCase().includes(needle) ||
        item.id.toLowerCase().includes(needle) ||
        item.group.toLowerCase().includes(needle)
      );
    });

  const grouped = Object.fromEntries(
    INGREDIENT_GROUPS.map((group) => [group, [] as IngredientDTO[]])
  ) as Record<IngredientGroup, IngredientDTO[]>;

  for (const item of items) {
    grouped[item.group].push(item);
  }

  return { items, grouped };
}

function getIngredientMap(db: DatabaseSync): Map<string, string> {
  const rows = db
    .prepare(`SELECT id, name FROM ingredients`)
    .all() as unknown as Array<{ id: string; name: string }>;
  const map = new Map<string, string>();
  for (const row of rows) {
    map.set(String(row.id), String(row.name));
  }
  return map;
}

function mapRecipeRow(row: RecipeRow, publicAppUrl: string): RecipeDTO {
  const mappedBase = {
    id: String(row.id),
    title: String(row.title),
    cookbookId: row.cookbook_id,
    cookbookTitle: String(row.cookbook_title),
    cookbookNote: String(row.cookbook_note),
    prepTime: String(row.prep_time),
    prepMinutes: Number(row.prep_minutes),
    method: row.method,
    servings: Number(row.servings),
    ingredients: JSON.parse(String(row.ingredients_json)) as string[],
    nutritionTags: JSON.parse(String(row.nutrition_tags_json)) as string[],
    isiPiringku: JSON.parse(String(row.isi_piringku_json)) as IsiPiringkuBreakdown,
    kcal: Number(row.kcal),
    wasteSavedGrams: Number(row.waste_saved_grams),
    moneySavedRp: Number(row.money_saved_rp),
    steps: JSON.parse(String(row.steps_json)) as string[]
  };

  return {
    ...mappedBase,
    shareWhatsappUrl: buildRecipeShareUrl(mappedBase, publicAppUrl)
  };
}

function scoreRecipe(
  recipe: RecipeDTO,
  selectedSet: Set<string>,
  ingredientNames: Map<string, string>
): RecipeMatchDTO {
  const matchedIngredients: RecipeIngredientRef[] = [];
  const missingIngredients: RecipeIngredientRef[] = [];

  for (const ingId of recipe.ingredients) {
    const ref: RecipeIngredientRef = {
      id: ingId,
      name: ingredientNames.get(ingId) ?? ingId
    };
    if (selectedSet.has(ingId)) {
      matchedIngredients.push(ref);
    } else {
      missingIngredients.push(ref);
    }
  }

  const totalRequired = recipe.ingredients.length;
  const matchedCount = matchedIngredients.length;
  const matchPercent =
    totalRequired > 0 ? Math.round((matchedCount / totalRequired) * 100) : 0;

  return {
    ...recipe,
    matchPercent,
    matchedCount,
    totalRequired,
    matchedIngredients,
    missingIngredients
  };
}

export function normalizeMethodFilter(method?: string): "all" | CookingMethod {
  if (!method) return "all";
  const cleaned = method.trim().toLowerCase();
  if (cleaned === "all" || cleaned === "semua alat") return "all";
  if (cleaned === "teflon" || cleaned === "teflon / kompor") return "Teflon";
  if (cleaned === "rice cooker") return "Rice Cooker";
  return "all";
}

export function normalizeCookbookFilter(cookbook?: string): "all" | CookbookId {
  if (!cookbook) return "all";
  const cleaned = cookbook.trim().toLowerCase();
  if (cleaned === "mustika-rasa") return "mustika-rasa";
  if (cleaned === "isi-piringku") return "isi-piringku";
  return "all";
}

export function listRecipes(
  db: DatabaseSync,
  env: AppEnv,
  filters: {
    ingredients?: string[];
    method?: string;
    cookbook?: string;
    q?: string;
  }
): RecipeMatchDTO[] {
  const publicAppUrl = getConfigValue(db, "public_app_url", env.PUBLIC_APP_URL);
  const ingredientNames = getIngredientMap(db);
  const selectedSet = new Set(
    (filters.ingredients ?? []).map((s) => s.trim().toLowerCase()).filter(Boolean)
  );
  const methodFilter = normalizeMethodFilter(filters.method);
  const cookbookFilter = normalizeCookbookFilter(filters.cookbook);
  const q = filters.q?.trim().toLowerCase();

  const rows = db
    .prepare(
      `SELECT
        id, title, cookbook_id, cookbook_title, cookbook_note,
        prep_time, prep_minutes, method, servings,
        ingredients_json, nutrition_tags_json, isi_piringku_json,
        kcal, waste_saved_grams, money_saved_rp, steps_json
      FROM recipes
      ORDER BY sort_order ASC`
    )
    .all() as unknown as RecipeRow[];

  const scored = rows
    .map((row) => mapRecipeRow(row, publicAppUrl))
    .filter((recipe) => {
      if (methodFilter !== "all" && recipe.method !== methodFilter) {
        return false;
      }
      if (cookbookFilter !== "all" && recipe.cookbookId !== cookbookFilter) {
        return false;
      }
      if (q) {
        const ingredientText = recipe.ingredients
          .map((id) => ingredientNames.get(id) ?? id)
          .join(" ");
        const haystack = [
          recipe.title,
          recipe.cookbookTitle,
          recipe.method,
          ...recipe.nutritionTags,
          ingredientText
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    })
    .map((recipe) => scoreRecipe(recipe, selectedSet, ingredientNames));

  if (selectedSet.size > 0) {
    scored.sort((a, b) => {
      if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
      if (b.matchedCount !== a.matchedCount) return b.matchedCount - a.matchedCount;
      if (a.missingIngredients.length !== b.missingIngredients.length) {
        return a.missingIngredients.length - b.missingIngredients.length;
      }
      return b.wasteSavedGrams - a.wasteSavedGrams;
    });
  }

  return scored;
}

export function getRecipeById(
  db: DatabaseSync,
  env: AppEnv,
  id: string,
  selectedIngredients: string[] = []
): RecipeMatchDTO {
  const publicAppUrl = getConfigValue(db, "public_app_url", env.PUBLIC_APP_URL);
  const row = db
    .prepare(
      `SELECT
        id, title, cookbook_id, cookbook_title, cookbook_note,
        prep_time, prep_minutes, method, servings,
        ingredients_json, nutrition_tags_json, isi_piringku_json,
        kcal, waste_saved_grams, money_saved_rp, steps_json
      FROM recipes
      WHERE id = ?
      LIMIT 1`
    )
    .get(id) as unknown as RecipeRow | undefined;

  if (!row) {
    throw new AppError(404, "RECIPE_NOT_FOUND", "Resep tidak ditemukan.");
  }

  const ingredientNames = getIngredientMap(db);
  const selectedSet = new Set(selectedIngredients.map((s) => s.trim().toLowerCase()).filter(Boolean));
  return scoreRecipe(mapRecipeRow(row, publicAppUrl), selectedSet, ingredientNames);
}

const COOK_COOLDOWN_MS = 15_000;

export function logRecipeCook(
  db: DatabaseSync,
  env: AppEnv,
  recipeId: string,
  deviceId: string,
  requestedServings?: number
): {
  cookLog: CookLogDTO;
  impact: ImpactSummaryDTO;
  surveyPrompt: SurveyPromptDTO;
} {
  const recipeRow = db
    .prepare(
      `SELECT id, title, servings, waste_saved_grams, money_saved_rp
       FROM recipes WHERE id = ? LIMIT 1`
    )
    .get(recipeId) as
    | {
        id: string;
        title: string;
        servings: number;
        waste_saved_grams: number;
        money_saved_rp: number;
      }
    | undefined;

  if (!recipeRow) {
    throw new AppError(404, "RECIPE_NOT_FOUND", "Resep tidak ditemukan.");
  }

  const lastCook = db
    .prepare(
      `SELECT created_at FROM cook_logs
       WHERE device_id = ? AND recipe_id = ?
       ORDER BY created_at DESC LIMIT 1`
    )
    .get(deviceId, recipeId) as { created_at: string } | undefined;

  if (lastCook) {
    const elapsedMs = Date.now() - new Date(String(lastCook.created_at)).getTime();
    if (elapsedMs >= 0 && elapsedMs < COOK_COOLDOWN_MS) {
      throw new AppError(
        409,
        "DUPLICATE_COOK_LOG",
        "Resep ini baru saja dicatat. Tunggu beberapa detik sebelum mencatat ulang."
      );
    }
  }

  const baseServings = Number(recipeRow.servings);
  const servings = requestedServings ?? baseServings;
  const scale = servings / baseServings;
  const gramsSaved = Math.round(Number(recipeRow.waste_saved_grams) * scale);
  const moneySavedRp = Math.round(Number(recipeRow.money_saved_rp) * scale);

  const id = `cook-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO cook_logs (
      id, recipe_id, recipe_title_snapshot, device_id, servings, grams_saved, money_saved_rp, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, recipeRow.id, String(recipeRow.title), deviceId, servings, gramsSaved, moneySavedRp, now);

  const cookLog: CookLogDTO = {
    id,
    recipeId: String(recipeRow.id),
    recipeTitle: String(recipeRow.title),
    servings,
    gramsSaved,
    moneySavedRp,
    createdAt: now
  };

  return {
    cookLog,
    impact: getImpactSummary(db),
    surveyPrompt: buildSurveyPrompt(db, env)
  };
}

export function listCookLogs(db: DatabaseSync, deviceId: string): CookLogDTO[] {
  const rows = db
    .prepare(
      `SELECT id, recipe_id, recipe_title_snapshot, device_id, servings, grams_saved, money_saved_rp, created_at
       FROM cook_logs
       WHERE device_id = ?
       ORDER BY created_at DESC
       LIMIT 30`
    )
    .all(deviceId) as unknown as CookLogRow[];

  return rows.map((row) => ({
    id: String(row.id),
    recipeId: String(row.recipe_id),
    recipeTitle: String(row.recipe_title_snapshot),
    servings: Number(row.servings),
    gramsSaved: Number(row.grams_saved),
    moneySavedRp: Number(row.money_saved_rp),
    createdAt: String(row.created_at)
  }));
}
