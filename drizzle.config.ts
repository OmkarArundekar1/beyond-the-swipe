/**
 * DRIZZLE CONFIGURATION
 * ======================
 * Used by `npm run db:push` (applies src/db/schema.ts to the database)
 * and `npm run db:generate` (generates SQL migrations in ./drizzle).
 *
 * Environment loading priority:
 *   1. Already-set environment variables (Vercel, shell, CI)
 *   2. .env.local (local development)
 *   3. .env (defaults)
 *
 * Note: Requires 'postgres' package installed as devDependency for drizzle-kit
 * to connect to PostgreSQL/Neon. The application (src/db/client.ts) uses
 * @neondatabase/serverless for runtime queries in edge/serverless environments.
 */
import { config as loadEnv } from "dotenv";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "drizzle-kit";

// Load environment variables from .env.local (if exists) or .env
// Does NOT overwrite existing environment variables
const envLocal = resolve(process.cwd(), ".env.local");
const envDefault = resolve(process.cwd(), ".env");

if (existsSync(envLocal)) {
  loadEnv({ path: envLocal, override: false });
} else if (existsSync(envDefault)) {
  loadEnv({ path: envDefault, override: false });
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
