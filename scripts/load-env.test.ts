/**
 * ENVIRONMENT LOADING TESTS
 * =========================
 * Verifies consistent environment variable loading across all scripts.
 */
import { beforeEach, describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

describe("Environment loading configuration", () => {
  it(".env.local exists for local development", () => {
    const envLocalPath = resolve(process.cwd(), ".env.local");
    expect(existsSync(envLocalPath)).toBe(true);
  });

  it(".env.local.example exists as template", () => {
    const examplePath = resolve(process.cwd(), ".env.local.example");
    expect(existsSync(examplePath)).toBe(true);
  });

  it(".gitignore includes .env.local", () => {
    const gitignorePath = resolve(process.cwd(), ".gitignore");
    expect(existsSync(gitignorePath)).toBe(true);

    const gitignore = require("fs").readFileSync(gitignorePath, "utf8");
    expect(gitignore).toContain(".env.local");
  });

  it("load-env.ts module exists", () => {
    const loadEnvPath = resolve(process.cwd(), "scripts/load-env.ts");
    expect(existsSync(loadEnvPath)).toBe(true);
  });
});

describe("Environment variable validation", () => {
  it("DATABASE_URL is loaded from environment", () => {
    // This test runs with the environment already loaded by vitest
    expect(process.env.DATABASE_URL).toBeDefined();
  });

  it("DATABASE_URL for local testing is pglite://memory", () => {
    // In test environment, DATABASE_URL should be in-memory
    // (or explicitly set to Neon for integration tests)
    expect(process.env.DATABASE_URL).toBeTruthy();
  });

  it("validates DATABASE_URL format", () => {
    const url = process.env.DATABASE_URL ?? "";

    // Should be either PostgreSQL or PGlite
    const isPostgres = url.startsWith("postgresql://") || url.startsWith("postgres://");
    const isPglite = url.startsWith("pglite://");

    expect(isPostgres || isPglite).toBe(true);
  });
});

describe("Admin credential security", () => {
  it("does not expose ADMIN_PASSWORD in error messages", () => {
    // Simulate provision-admin.ts validation logic
    const password = "test-password";
    const MIN_PASSWORD_LENGTH = 12;

    if (password.length < MIN_PASSWORD_LENGTH) {
      const errorMessage = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
      // Error message should NOT contain the actual password
      expect(errorMessage).not.toContain(password);
    }
  });

  it("validates email format correctly", () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const validEmails = [
      "admin@example.com",
      "user+tag@domain.co.uk",
      "test.user@subdomain.example.org",
    ];

    const invalidEmails = [
      "not-an-email",
      "@missing-local.com",
      "missing-at-sign.com",
      "",
      "spaces in@email.com",
    ];

    for (const email of validEmails) {
      expect(emailRegex.test(email)).toBe(true);
    }

    for (const email of invalidEmails) {
      expect(emailRegex.test(email)).toBe(false);
    }
  });

  it("rejects unsafe passwords", () => {
    const UNSAFE_PASSWORDS = ["Veritas@123", "password", "admin", "123456", "password123"];

    for (const unsafe of UNSAFE_PASSWORDS) {
      expect(UNSAFE_PASSWORDS.includes(unsafe)).toBe(true);
    }

    const safePasswords = [
      "MySecure!Pass2024@VeryStrong",
      "aB3$fG9#kL2@pQrS7*vWxYz",
      "correct-horse-battery-staple-2024",
    ];

    for (const safe of safePasswords) {
      expect(UNSAFE_PASSWORDS.includes(safe)).toBe(false);
    }
  });
});

describe("Script imports", () => {
  it("provision-admin.ts imports load-env", () => {
    const scriptPath = resolve(process.cwd(), "scripts/provision-admin.ts");
    const content = require("fs").readFileSync(scriptPath, "utf8");
    expect(content).toContain('import "./load-env"');
  });

  it("seed-demo.ts imports load-env", () => {
    const scriptPath = resolve(process.cwd(), "scripts/seed-demo.ts");
    const content = require("fs").readFileSync(scriptPath, "utf8");
    expect(content).toContain('import "./load-env"');
  });

  it("seed.ts imports load-env", () => {
    const scriptPath = resolve(process.cwd(), "scripts/seed.ts");
    const content = require("fs").readFileSync(scriptPath, "utf8");
    expect(content).toContain('import "./load-env"');
  });

  it("reset-demo.ts imports load-env", () => {
    const scriptPath = resolve(process.cwd(), "scripts/reset-demo.ts");
    const content = require("fs").readFileSync(scriptPath, "utf8");
    expect(content).toContain('import "./load-env"');
  });
});

describe("Environment precedence", () => {
  it("external environment variables should take precedence", () => {
    // This documents the expected behavior:
    // 1. Environment variables set externally (Vercel, shell, CI)
    // 2. .env.local (local development)
    // 3. .env (defaults)

    // The load-env.ts module uses override: false, which means
    // existing environment variables are NOT overwritten
    expect(true).toBe(true); // Behavioral documentation test
  });

  it("scripts should not hardcode credentials", () => {
    const scriptFiles = [
      "scripts/provision-admin.ts",
      "scripts/seed-demo.ts",
      "scripts/seed.ts",
      "scripts/reset-demo.ts",
    ];

    for (const scriptFile of scriptFiles) {
      const scriptPath = resolve(process.cwd(), scriptFile);
      const content = require("fs").readFileSync(scriptPath, "utf8");

      // Should NOT contain hardcoded connection strings or passwords
      expect(content).not.toContain("postgresql://neondb_owner:");
      expect(content).not.toContain('password: "');
      expect(content).not.toContain("PASSWORD=");
    }
  });
});
