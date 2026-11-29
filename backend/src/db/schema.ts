import type { DatabaseSync } from "node:sqlite";

function ensureColumn(
  db: DatabaseSync,
  tableName: string,
  columnName: string,
  columnDefinition: string
): void {
  const columns = db
    .prepare(`PRAGMA table_info(${tableName})`)
    .all() as Array<{ name: string }>;
  if (!columns.some((col) => col.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDefinition};`);
  }
}

export function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS app_config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS surplus_posts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      vendor TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('Makanan Matang', 'Snack', 'Bahan Segar')),
      price_type TEXT NOT NULL CHECK (price_type IN ('gratis', 'tebus')),
      price_amount INTEGER NOT NULL CHECK (price_amount >= 0),
      portions_left INTEGER NOT NULL CHECK (portions_left >= 0),
      total_portions INTEGER NOT NULL CHECK (total_portions >= 1),
      grams_per_portion INTEGER NOT NULL CHECK (grams_per_portion >= 50),
      estimated_retail_value_rp INTEGER NOT NULL CHECK (estimated_retail_value_rp >= 0),
      pickup_window TEXT NOT NULL,
      location TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      maps_url TEXT,
      whatsapp TEXT NOT NULL,
      description TEXT NOT NULL,
      photo_url TEXT,
      is_campus_event INTEGER NOT NULL DEFAULT 0 CHECK (is_campus_event IN (0, 1)),
      safety_badges_json TEXT NOT NULL DEFAULT '[]',
      safety_checks_json TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'hidden')),
      is_seed INTEGER NOT NULL DEFAULT 0 CHECK (is_seed IN (0, 1)),
      created_by_device TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS claims (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      post_id TEXT NOT NULL REFERENCES surplus_posts(id) ON DELETE CASCADE,
      device_id TEXT NOT NULL,
      title_snapshot TEXT NOT NULL,
      vendor_snapshot TEXT NOT NULL,
      location_snapshot TEXT NOT NULL,
      latitude_snapshot REAL,
      longitude_snapshot REAL,
      maps_url_snapshot TEXT,
      pickup_window_snapshot TEXT NOT NULL,
      whatsapp_snapshot TEXT NOT NULL,
      price_type_snapshot TEXT NOT NULL CHECK (price_type_snapshot IN ('gratis', 'tebus')),
      price_amount_snapshot INTEGER NOT NULL CHECK (price_amount_snapshot >= 0),
      portions INTEGER NOT NULL CHECK (portions IN (1, 2)),
      grams_saved INTEGER NOT NULL CHECK (grams_saved >= 0),
      money_saved_rp INTEGER NOT NULL CHECK (money_saved_rp >= 0),
      user_name TEXT NOT NULL,
      note TEXT,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'picked_up', 'cancelled')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ingredients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      group_name TEXT NOT NULL CHECK (group_name IN ('Karbohidrat', 'Protein', 'Sayur & Buah', 'Bumbu & Pelengkap')),
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS recipes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      cookbook_id TEXT NOT NULL DEFAULT 'mustika-rasa',
      cookbook_title TEXT NOT NULL DEFAULT 'Mustika Rasa (1967)',
      cookbook_note TEXT NOT NULL DEFAULT '',
      prep_time TEXT NOT NULL,
      prep_minutes INTEGER NOT NULL CHECK (prep_minutes > 0),
      method TEXT NOT NULL CHECK (method IN ('Teflon', 'Rice Cooker')),
      servings INTEGER NOT NULL CHECK (servings > 0),
      ingredients_json TEXT NOT NULL,
      nutrition_tags_json TEXT NOT NULL,
      isi_piringku_json TEXT NOT NULL,
      kcal INTEGER NOT NULL CHECK (kcal > 0),
      waste_saved_grams INTEGER NOT NULL CHECK (waste_saved_grams >= 0),
      money_saved_rp INTEGER NOT NULL CHECK (money_saved_rp >= 0),
      steps_json TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cook_logs (
      id TEXT PRIMARY KEY,
      recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
      recipe_title_snapshot TEXT NOT NULL,
      device_id TEXT NOT NULL,
      servings INTEGER NOT NULL CHECK (servings > 0),
      grams_saved INTEGER NOT NULL CHECK (grams_saved >= 0),
      money_saved_rp INTEGER NOT NULL CHECK (money_saved_rp >= 0),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS storage_tips (
      id TEXT PRIMARY KEY,
      item TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('bahan', 'label')),
      shelf_life TEXT NOT NULL,
      storage_place TEXT NOT NULL,
      tip TEXT NOT NULL,
      spoilage_signs_json TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS islamic_values (
      id TEXT PRIMARY KEY,
      reference TEXT NOT NULL,
      title TEXT NOT NULL,
      quote TEXT NOT NULL,
      campus_takeaway TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS poll_questions (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS poll_options (
      poll_id TEXT NOT NULL REFERENCES poll_questions(id) ON DELETE CASCADE,
      option_id TEXT NOT NULL,
      label TEXT NOT NULL,
      base_votes INTEGER NOT NULL CHECK (base_votes >= 0),
      sort_order INTEGER NOT NULL,
      PRIMARY KEY (poll_id, option_id)
    );

    CREATE TABLE IF NOT EXISTS poll_votes (
      poll_id TEXT NOT NULL,
      device_id TEXT NOT NULL,
      option_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (poll_id, device_id),
      FOREIGN KEY (poll_id, option_id) REFERENCES poll_options(poll_id, option_id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_surplus_status_cat_created
      ON surplus_posts(status, category, created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_claims_device_created
      ON claims(device_id, created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_claims_post_status
      ON claims(post_id, status);

    CREATE INDEX IF NOT EXISTS idx_cook_logs_device_recipe_created
      ON cook_logs(device_id, recipe_id, created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_poll_votes_poll_option
      ON poll_votes(poll_id, option_id);
  `);

  ensureColumn(db, "surplus_posts", "photo_url", "TEXT");
  ensureColumn(
    db,
    "surplus_posts",
    "is_campus_event",
    "INTEGER NOT NULL DEFAULT 0 CHECK (is_campus_event IN (0, 1))"
  );
  ensureColumn(db, "surplus_posts", "latitude", "REAL");
  ensureColumn(db, "surplus_posts", "longitude", "REAL");
  ensureColumn(db, "surplus_posts", "maps_url", "TEXT");

  ensureColumn(db, "claims", "maps_url_snapshot", "TEXT");
  ensureColumn(db, "claims", "latitude_snapshot", "REAL");
  ensureColumn(db, "claims", "longitude_snapshot", "REAL");

  // Migrate ingredients CHECK constraint if DB was initialized with the old 3-group constraint
  const ingredientsTable = db
    .prepare(`SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'ingredients'`)
    .get() as { sql?: string } | undefined;

  if (ingredientsTable?.sql && !ingredientsTable.sql.includes("Bumbu & Pelengkap")) {
    db.exec(`
      CREATE TABLE ingredients_new (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        group_name TEXT NOT NULL CHECK (group_name IN ('Karbohidrat', 'Protein', 'Sayur & Buah', 'Bumbu & Pelengkap')),
        sort_order INTEGER NOT NULL
      );
      INSERT INTO ingredients_new (id, name, group_name, sort_order)
      SELECT id, name, group_name, sort_order FROM ingredients;
      DROP TABLE ingredients;
      ALTER TABLE ingredients_new RENAME TO ingredients;
    `);
  }

  ensureColumn(db, "recipes", "cookbook_id", "TEXT NOT NULL DEFAULT 'mustika-rasa'");
  ensureColumn(db, "recipes", "cookbook_title", "TEXT NOT NULL DEFAULT 'Mustika Rasa (1967)'");
  ensureColumn(db, "recipes", "cookbook_note", "TEXT NOT NULL DEFAULT ''");
}
