/**
 * `npm run db:seed` — creates the simulated eLitmus registry, the fictional demo
 * accounts and their starting state. Safe to run repeatedly.
 *
 * LEGACY: This script uses seedDatabase() which creates an admin account with the
 * demo password. For production/preview deployments, use:
 *   1. npm run db:push
 *   2. npm run provision-admin
 *   3. npm run seed-demo
 *
 * Required environment variables:
 *   DATABASE_URL - PostgreSQL connection string
 *
 * Environment loading priority:
 *   1. Already-set environment variables (Vercel, shell, CI)
 *   2. .env.local (local development)
 *   3. .env (defaults)
 */
import "./load-env";
import { seedDatabase } from "../src/db/seed";

seedDatabase()
  .then(() => {
    console.log("Seed complete: demo accounts and registry are ready.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
