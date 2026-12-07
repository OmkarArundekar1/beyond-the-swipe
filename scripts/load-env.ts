/**
 * ENVIRONMENT LOADER
 * ==================
 * Centralized environment loading for standalone scripts.
 *
 * Loading priority (first found wins):
 *   1. Already-set environment variables (e.g., from Vercel, shell, CI)
 *   2. .env.local (local development overrides)
 *   3. .env (defaults, should be gitignored or contain only examples)
 *
 * This ensures:
 * - Local development works automatically with .env.local
 * - Vercel/production environment variables take precedence
 * - Secrets are never overwritten by local files
 */
import { config as loadEnv } from "dotenv";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Loads environment variables from .env.local (if exists) or .env.
 * Does NOT overwrite existing environment variables.
 */
export function loadEnvironment(): void {
  const root = process.cwd();
  const envLocal = resolve(root, ".env.local");
  const envDefault = resolve(root, ".env");

  // Try .env.local first (local development configuration)
  if (existsSync(envLocal)) {
    loadEnv({ path: envLocal, override: false });
    return;
  }

  // Fall back to .env (defaults or CI configuration)
  if (existsSync(envDefault)) {
    loadEnv({ path: envDefault, override: false });
    return;
  }

  // No .env files found - rely on environment variables already set
  // (e.g., Vercel, GitHub Actions, manually exported)
}

// Auto-load when this module is imported
loadEnvironment();
