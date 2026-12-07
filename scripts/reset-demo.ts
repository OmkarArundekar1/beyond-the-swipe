/**
 * `npm run db:reset-demo` — restores only the seeded demo accounts to their starting state.
 * Accounts created by real sign-ups are never touched.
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
import { resetDemoData } from "../src/db/seed";

resetDemoData()
  .then(() => {
    console.log("Demo data reset.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Reset failed:", error);
    process.exit(1);
  });
