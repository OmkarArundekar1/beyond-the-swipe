/**
 * `npm run provision-admin` — creates or updates the administrator account using
 * credentials from environment variables.
 *
 * Required environment variables:
 *   ADMIN_EMAIL    - Administrator email address
 *   ADMIN_PASSWORD - Strong unique password (never use demo password)
 *   DATABASE_URL   - PostgreSQL connection string
 *
 * Environment loading priority:
 *   1. Already-set environment variables (Vercel, shell, CI)
 *   2. .env.local (local development)
 *   3. .env (defaults)
 *
 * Safety:
 *   - Rejects missing credentials
 *   - Rejects weak or demo passwords
 *   - Idempotent (safe to run multiple times)
 *   - Updates existing account to ensure admin role
 */
import "./load-env";
import bcrypt from "bcryptjs";
import { db } from "../src/db/client";
import { users } from "../src/db/schema";

const UNSAFE_PASSWORDS = ["Veritas@123", "password", "admin", "123456", "password123"];
const MIN_PASSWORD_LENGTH = 12;

async function provisionAdmin(): Promise<void> {
  // Check DATABASE_URL first
  if (!process.env.DATABASE_URL) {
    console.error("❌ DATABASE_URL environment variable is required.");
    console.error("   Set it in .env.local or pass it explicitly:");
    console.error("   DATABASE_URL=postgresql://... npm run provision-admin");
    process.exit(1);
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  // Validate credentials presence
  if (!email || !password) {
    console.error("❌ ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.");
    console.error("   Set them in .env.local or pass them explicitly:");
    console.error("   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=<strong-password> npm run provision-admin");
    console.error("");
    console.error("   Generate a strong password with:");
    console.error("   openssl rand -base64 32");
    process.exit(1);
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    console.error(`❌ Invalid email format: ${email}`);
    process.exit(1);
  }

  // Reject weak passwords
  if (password.length < MIN_PASSWORD_LENGTH) {
    console.error(`❌ Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
    console.error("   Generate a strong password with: openssl rand -base64 32");
    process.exit(1);
  }

  // Reject known unsafe passwords
  if (UNSAFE_PASSWORDS.includes(password)) {
    console.error(`❌ Cannot use common or demo password for admin account.`);
    console.error("   The admin password must be unique and strong.");
    console.error("   Generate a strong password with: openssl rand -base64 32");
    process.exit(1);
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date();

  // Create or update admin account
  const admin = {
    passwordHash,
    role: "admin" as const,
    status: "active" as const,
    isDemo: false,
    isScripted: false,
    seedKey: null,
    firstName: "Administrator",
    referralCode: "ADMIN",
    consentMarketing: false,
    updatedAt: now,
  };

  const rows = await db
    .insert(users)
    .values({
      email,
      ...admin,
    })
    .onConflictDoUpdate({
      target: users.email,
      set: {
        ...admin,
        // Preserve profile data if account already exists
      },
    })
    .returning({ id: users.id, email: users.email, role: users.role });

  const result = rows[0];
  if (!result) {
    console.error("❌ Failed to provision admin account.");
    process.exit(1);
  }

  console.log("✅ Administrator account provisioned successfully");
  console.log(`   Email: ${result.email}`);
  console.log(`   Role: ${result.role}`);
  console.log(`   User ID: ${result.id}`);
  console.log("");
  console.log("   You can now log in with the provided credentials.");
}

provisionAdmin()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Admin provisioning failed:", error);
    process.exit(1);
  });
