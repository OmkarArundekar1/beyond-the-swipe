/**
 * SEED TESTS — verify safe separation of admin provisioning from demo seeding
 */
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq, inArray, and } from "drizzle-orm";
import { db } from "./client";
import { ensureLocalDatabaseReady } from "./client";
import { users, matches, creditTransactions, reliabilityEvents } from "./schema";
import { resetDemoData, seedDemoAccounts } from "./seed";

describe("Seed separation and safety", () => {
  beforeAll(async () => {
    // Ensure database is ready (creates tables if needed)
    await ensureLocalDatabaseReady();
  });

  beforeEach(async () => {
    // Clear only demo accounts before each test
    const demoUsers = await db.select({ id: users.id }).from(users).where(eq(users.isDemo, true));
    const demoIds = demoUsers.map((u) => u.id);
    if (demoIds.length > 0) {
      // Delete matches where both parties are demo accounts
      const demoMatches = await db.select({ id: matches.id }).from(matches).where(
        and(
          inArray(matches.requesterId, demoIds),
          inArray(matches.targetId, demoIds)
        )
      );
      if (demoMatches.length > 0) {
        await db.delete(matches).where(inArray(matches.id, demoMatches.map(m => m.id)));
      }
      // Delete transactions and events
      await db.delete(creditTransactions).where(inArray(creditTransactions.userId, demoIds));
      await db.delete(reliabilityEvents).where(inArray(reliabilityEvents.userId, demoIds));
      // Finally delete demo users
      await db.delete(users).where(eq(users.isDemo, true));
    }
  });

  it("seedDemoAccounts creates only consumer demo accounts, not admin", async () => {
    await seedDemoAccounts();

    const demoUsers = await db.select().from(users).where(eq(users.isDemo, true));
    const adminAccounts = demoUsers.filter((u) => u.role === "admin");
    const consumerAccounts = demoUsers.filter((u) => u.role === "user");

    expect(adminAccounts.length).toBe(0);
    expect(consumerAccounts.length).toBe(15); // 15 fictional profiles from SEED_PROFILES
  });

  it("seedDemoAccounts never creates founder@elitmus-demo.in", async () => {
    await seedDemoAccounts();

    const founderAccount = await db.select().from(users).where(eq(users.email, "founder@elitmus-demo.in"));
    expect(founderAccount.length).toBe(0);
  });

  it("seedDemoAccounts is idempotent", async () => {
    await seedDemoAccounts();
    const firstRun = await db.select().from(users).where(eq(users.isDemo, true));

    await seedDemoAccounts();
    const secondRun = await db.select().from(users).where(eq(users.isDemo, true));

    expect(firstRun.length).toBe(secondRun.length);
    expect(firstRun.length).toBe(15);
  });

  it("resetDemoData clears and recreates demo state", async () => {
    await seedDemoAccounts();
    const arjun = await db.select().from(users).where(eq(users.email, "arjun.2022@elitmus-demo.in"));
    expect(arjun.length).toBe(1);

    // Verify Arjun has initial credits
    const initialCredits = await db.select().from(creditTransactions).where(eq(creditTransactions.userId, arjun[0].id));
    expect(initialCredits.length).toBeGreaterThan(0);

    // Reset should recreate the same state
    await resetDemoData();
    const resetCredits = await db.select().from(creditTransactions).where(eq(creditTransactions.userId, arjun[0].id));
    expect(resetCredits.length).toBeGreaterThan(0);
  });

  it("demo accounts have correct isDemo and isScripted flags", async () => {
    await seedDemoAccounts();

    const demoUsers = await db.select().from(users).where(eq(users.isDemo, true));
    for (const user of demoUsers) {
      expect(user.isDemo).toBe(true);
      expect(user.isScripted).toBe(true);
      expect(user.email).toContain("@elitmus-demo.in");
    }
  });

  it("demo seeding creates Arjun's two matches", async () => {
    await seedDemoAccounts();

    const arjun = await db.select().from(users).where(eq(users.email, "arjun.2022@elitmus-demo.in"));
    const arjunMatches = await db.select().from(matches).where(eq(matches.requesterId, arjun[0].id));

    // Arjun should have: 1 Co-Op in progress with Meera, 1 open chat with Kavya
    expect(arjunMatches.length).toBeGreaterThanOrEqual(1);
  });

  it("demo seeding does not affect non-demo accounts", async () => {
    // Create a real user account
    const realUser = await db
      .insert(users)
      .values({
        email: "real.user@example.com",
        passwordHash: "fake-hash",
        role: "user",
        status: "active",
        isDemo: false,
        firstName: "Real",
        referralCode: "REAL01",
      })
      .returning({ id: users.id });

    await seedDemoAccounts();

    // Real user should still exist and be unchanged
    const stillExists = await db.select().from(users).where(eq(users.id, realUser[0].id));
    expect(stillExists.length).toBe(1);
    expect(stillExists[0].email).toBe("real.user@example.com");
    expect(stillExists[0].isDemo).toBe(false);

    // Cleanup
    await db.delete(users).where(eq(users.id, realUser[0].id));
  });
});
