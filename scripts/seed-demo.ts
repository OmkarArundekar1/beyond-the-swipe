/**
 * `npm run seed-demo` — seeds the fictional demo accounts and their interactions.
 * Never creates or modifies administrator accounts.
 *
 * Safe to run multiple times (idempotent). Only affects demo accounts with
 * @elitmus-demo.in email addresses.
 *
 * Required environment variables:
 *   DATABASE_URL - PostgreSQL connection string
 *
 * Environment loading priority:
 *   1. Already-set environment variables (Vercel, shell, CI)
 *   2. .env.local (local development)
 *   3. .env (defaults)
 *
 * Before running this:
 *   1. Run `npm run db:push` to create/update the schema
 *   2. Run `npm run provision-admin` to create a secure admin account
 */
import "./load-env";
import { seedDemoAccounts } from "../src/db/seed";

async function runSeedDemo(): Promise<void> {
  // Validate DATABASE_URL is present
  if (!process.env.DATABASE_URL) {
    console.error("❌ DATABASE_URL environment variable is required.");
    console.error("   Set it in .env.local or pass it explicitly:");
    console.error("   DATABASE_URL=postgresql://... npm run seed-demo");
    process.exit(1);
  }

  await seedDemoAccounts();

  console.log("✅ Demo accounts seeded successfully.");
  console.log("   15 fictional consumer profiles are ready.");
  console.log("   Demo state includes:");
  console.log("     - Arjun: Co-Op in progress with Meera, chat with Kavya");
  console.log("     - Rohan: Invitation from Nandini (recovery path)");
  console.log("     - Sample orders, funnel events, and reliability history");
  console.log("");
  console.log("   Enable demo mode by setting DEMO_MODE=true in environment.");
}

runSeedDemo()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Demo seeding failed:", error);
    process.exit(1);
  });
