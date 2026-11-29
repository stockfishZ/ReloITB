import type { DatabaseSync } from "node:sqlite";
import type { AppEnv } from "../../config/env.js";
import {
  BASELINE_IMPACT,
  COOKBOOKS,
  COOKING_METHODS,
  FOOD_SAFETY_CHECKLIST,
  INGREDIENT_GROUPS,
  SURPLUS_CATEGORIES
} from "../../db/seed.js";
import type { AppConfigDTO, SurveyPromptDTO } from "../../types/api.js";

export function getConfigValue(db: DatabaseSync, key: string, fallback: string): string {
  const row = db
    .prepare(`SELECT value FROM app_config WHERE key = ? LIMIT 1`)
    .get(key) as { value: string } | undefined;
  return row?.value ?? fallback;
}

export function setConfigValue(db: DatabaseSync, key: string, value: string): void {
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO app_config (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).run(key, value, now);
}

export function buildSurveyPrompt(db: DatabaseSync, env: AppEnv): SurveyPromptDTO {
  const googleFormUrl = getConfigValue(db, "google_form_url", env.GOOGLE_FORM_URL);
  return {
    title: "Bantu Evaluasi Proyek WI2011 ITB",
    description:
      "Isi survei singkat Pre/Post ReloITB (~1 menit) agar dampak pengurangan food waste kampus dapat terukur untuk laporan kelompok.",
    ctaLabel: "Isi Google Form Survei",
    googleFormUrl
  };
}

export function getAppConfig(db: DatabaseSync, env: AppEnv): AppConfigDTO {
  const googleFormUrl = getConfigValue(db, "google_form_url", env.GOOGLE_FORM_URL);
  const publicAppUrl = getConfigValue(db, "public_app_url", env.PUBLIC_APP_URL);

  return {
    googleFormUrl,
    publicAppUrl,
    baselineImpact: { ...BASELINE_IMPACT },
    surveyPrompt: buildSurveyPrompt(db, env),
    categories: [...SURPLUS_CATEGORIES],
    cookingMethods: [...COOKING_METHODS],
    ingredientGroups: [...INGREDIENT_GROUPS],
    cookbooks: COOKBOOKS.map((book) => ({ ...book })),
    foodSafetyChecklist: FOOD_SAFETY_CHECKLIST.map((item) => ({ ...item }))
  };
}
