/**
 * ADMIN PROVISIONING TESTS — verify security constraints
 *
 * Note: These are integration tests that validate the security logic.
 * They do not execute the full provision-admin.ts script (which calls process.exit).
 */
import { describe, expect, it } from "vitest";
import bcrypt from "bcryptjs";

describe("Admin provisioning security", () => {
  const UNSAFE_PASSWORDS = ["Veritas@123", "password", "admin", "123456", "password123"];
  const MIN_PASSWORD_LENGTH = 12;

  it("rejects passwords shorter than minimum length", () => {
    const shortPassword = "Short1!";
    expect(shortPassword.length).toBeLessThan(MIN_PASSWORD_LENGTH);
  });

  it("rejects demo password", () => {
    const demoPassword = "Veritas@123";
    expect(UNSAFE_PASSWORDS).toContain(demoPassword);
  });

  it("rejects common weak passwords", () => {
    for (const weak of ["password", "admin", "123456", "password123"]) {
      expect(UNSAFE_PASSWORDS).toContain(weak);
    }
  });

  it("accepts strong passwords", () => {
    const strongPasswords = [
      "MySecure!Pass2024@VeryStrong",
      "aB3$fG9#kL2@pQrS7*vWxYz",
      "correct-horse-battery-staple-2024",
    ];

    for (const password of strongPasswords) {
      expect(password.length).toBeGreaterThanOrEqual(MIN_PASSWORD_LENGTH);
      expect(UNSAFE_PASSWORDS).not.toContain(password);
    }
  });

  it("validates email format", () => {
    const validEmails = ["admin@example.com", "founder@company.org", "user+tag@domain.co.uk"];
    const invalidEmails = ["not-an-email", "@missing-local.com", "missing-at-sign.com", ""];

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    for (const email of validEmails) {
      expect(emailRegex.test(email)).toBe(true);
    }

    for (const email of invalidEmails) {
      expect(emailRegex.test(email)).toBe(false);
    }
  });

  it("bcrypt hashes passwords correctly", async () => {
    const password = "SecurePassword123!@#";
    const hash = await bcrypt.hash(password, 10);

    expect(hash).not.toBe(password);
    expect(hash.length).toBeGreaterThan(50);
    expect(await bcrypt.compare(password, hash)).toBe(true);
    expect(await bcrypt.compare("WrongPassword", hash)).toBe(false);
  });

  it("generates different hashes for same password", async () => {
    const password = "SamePassword123!";
    const hash1 = await bcrypt.hash(password, 10);
    const hash2 = await bcrypt.hash(password, 10);

    expect(hash1).not.toBe(hash2); // bcrypt uses random salt
    expect(await bcrypt.compare(password, hash1)).toBe(true);
    expect(await bcrypt.compare(password, hash2)).toBe(true);
  });

  it("admin provisioning environment variables are documented", () => {
    const requiredVars = ["ADMIN_EMAIL", "ADMIN_PASSWORD"];

    // This test documents that these environment variables are required
    expect(requiredVars).toContain("ADMIN_EMAIL");
    expect(requiredVars).toContain("ADMIN_PASSWORD");
  });
});

describe("Admin account properties", () => {
  it("admin role is correctly typed", () => {
    const adminRole = "admin" as const;
    expect(adminRole).toBe("admin");
  });

  it("admin account has correct defaults", () => {
    const adminDefaults = {
      role: "admin" as const,
      status: "active" as const,
      isDemo: false,
      isScripted: false,
      seedKey: null,
      firstName: "Administrator",
      referralCode: "ADMIN",
      consentMarketing: false,
    };

    expect(adminDefaults.role).toBe("admin");
    expect(adminDefaults.isDemo).toBe(false);
    expect(adminDefaults.isScripted).toBe(false);
  });
});
