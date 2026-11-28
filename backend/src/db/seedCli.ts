import { loadEnv } from "../config/env.js";
import { openDatabase } from "./database.js";
import { initSchema } from "./schema.js";
import { resetDemoData } from "./seed.js";

const env = loadEnv();
const db = openDatabase(env.DB_PATH);

try {
  initSchema(db);
  resetDemoData(db, env, { resetConfig: true });
  console.log(`Seeded ReloITB SQLite database at ${env.DB_PATH}`);
} finally {
  db.close();
}
