# Database Seeding Audit Report - Beyond the Swipe

**Date:** 2026-12-06
**Deployment Target:** Vercel Preview (Neon PostgreSQL)
**Security Classification:** MEDIUM RISK - Requires Mitigation Before Hosted Deployment

---

## Executive Summary

The current database seeding implementation is **not safe for hosted deployment** without modification. All 13 seeded accounts (including the admin account `founder@elitmus-demo.in`) share the hardcoded password `"Veritas@123"`, creating a critical security vulnerability if deployed to a publicly accessible Vercel Preview environment.

**Key Findings:**
- ✅ Seeding logic is idempotent and safe to run multiple times
- ✅ No destructive operations outside demo account scope
- ✅ Clear separation between demo accounts and real user sign-ups
- ⚠️ **CRITICAL**: Admin account uses shared demo password
- ⚠️ **HIGH**: Demo password is visible in source code and login page
- ⚠️ **MEDIUM**: No environment-based initialization strategy

**Recommendation:** Implement three-tier initialization strategy separating essential schema setup, secure admin provisioning, and optional demo data.

---

## 1. Seeded Accounts Inventory

### 1.1 Administrator Account
```typescript
// src/data/seedProfiles.ts
export const SEED_ADMIN = {
  key: "founder",
  email: "founder@elitmus-demo.in",
  firstName: "Founder"
};
```
- **Email:** `founder@elitmus-demo.in`
- **Role:** `admin` (full system access)
- **Password:** `"Veritas@123"` (bcrypt hashed, **shared with all demo users**)
- **Capabilities:** Access to `/admin` dashboard, all administrative functions
- **Security Risk:** **CRITICAL** - Single point of failure with public credentials

### 1.2 Demo User Accounts (12 Profiles)
All located in `src/data/seedProfiles.ts` → `SEED_PROFILES` array:

| Seed Key | Email | Batch Year | eLitmus ID | PH Percentile | Role |
|----------|-------|------------|------------|---------------|------|
| arjun | arjun.2022@elitmus-demo.in | 2022 | ELM-2022-500100 | 85 | consumer |
| ananya | ananya.2023@elitmus-demo.in | 2023 | ELM-2023-500101 | 88 | consumer |
| rohan | rohan.2021@elitmus-demo.in | 2021 | ELM-2021-500102 | 92 | consumer |
| meera | meera.2022@elitmus-demo.in | 2022 | ELM-2022-500103 | 78 | consumer |
| kavya | kavya.2021@elitmus-demo.in | 2021 | ELM-2021-500104 | 95 | consumer |
| isha | isha.2023@elitmus-demo.in | 2023 | ELM-2023-500105 | 73 | consumer |
| tara | tara.2022@elitmus-demo.in | 2022 | ELM-2022-500106 | 89 | consumer |
| vikram | vikram.2022@elitmus-demo.in | 2022 | ELM-2022-500107 | 91 | consumer |
| dev | dev.2020@elitmus-demo.in | 2020 | ELM-2020-500108 | 70 | consumer |
| nandini | nandini.2021@elitmus-demo.in | 2021 | ELM-2021-500109 | 87 | consumer |
| karthik | karthik.2023@elitmus-demo.in | 2023 | ELM-2023-500110 | 80 | consumer |
| sameer | sameer.2021@elitmus-demo.in | 2021 | ELM-2021-500111 | 94 | consumer |

**Additional Profiles** (defined but not shown on login page):
- riya.2020@elitmus-demo.in
- aditya.2022@elitmus-demo.in
- kabir.2021@elitmus-demo.in

**All demo accounts:**
- **Password:** `"Veritas@123"` (bcrypt hashed, **publicly visible on `/login` page in demo mode**)
- **Role:** `consumer` (standard user permissions)
- **Purpose:** Demonstrate matching, chat, wallet, co-op, and store features
- **Security Risk:** **MEDIUM** - Acceptable for demo purposes if clearly labeled

### 1.3 Spare Registry IDs
32 pre-generated eLitmus IDs for dynamic profile creation:
```typescript
export const SPARE_REGISTRY_IDS: {
  elitmusId: string;
  batchYear: number;
  phPercentile: number;
}[] = [2020, 2021, 2022, 2023].flatMap((year, y) =>
  Array.from({ length: 8 }, (_, i) => ({
    elitmusId: `ELM-${year}-${String(600100 + y * 1000 + i * 37).padStart(6, "0")}`,
    batchYear: year,
    phPercentile: 70 + (i * 3) % 20,
  }))
);
```
- **Purpose:** Pre-allocated IDs for future demo accounts
- **Current Usage:** Not yet implemented in seed logic
- **Security Risk:** **LOW** - No associated credentials

---

## 2. Password Security Analysis

### 2.1 Credential Exposure
```typescript
// src/data/seedProfiles.ts (line 1)
/** Password for every demo account. Shown on the login page in demo mode. */
export const DEMO_PASSWORD = "Veritas@123";
```

**Exposure Vectors:**
1. **Source Code:** Plain text constant in version control
2. **Login UI:** Displayed on `/login` page when `DEMO_SETTINGS.demoMode === true`
3. **Documentation:** Referenced in component comments

**Hashing Implementation:**
```typescript
// src/db/seed.ts (line 32)
const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
```
- ✅ Uses bcrypt with cost factor 10 (industry standard)
- ✅ Hashes stored in database, not plain text
- ⚠️ **But:** Source password is public, so hashing provides minimal protection

### 2.2 Admin Account Risk Assessment
**Current State:**
- Admin account `founder@elitmus-demo.in` uses same `DEMO_PASSWORD` as all demo users
- Admin role grants access to:
  - `/admin` dashboard (user management, analytics, trust ledger, vault, cohort management)
  - `requireAdmin()` protected server actions
  - Sensitive business data and user information

**Attack Scenario (Vercel Preview Deployment):**
1. Attacker discovers preview URL (e.g., `veritas-git-feature-preview.vercel.app`)
2. Attacker navigates to `/login`
3. If demo mode enabled: password `"Veritas@123"` is visible on page
4. If demo mode disabled: attacker finds password in public GitHub repository
5. Attacker logs in as `founder@elitmus-demo.in` with full admin privileges
6. **Result:** Complete compromise of preview environment

**Risk Level:** **CRITICAL** for hosted deployment, **ACCEPTABLE** for local development

---

## 3. Seeding Logic Safety Analysis

### 3.1 Entry Points
1. **Script:** `npm run seed` → `scripts/seed.ts` → `seedDatabase()`
2. **Script:** `npm run reset-demo` → `scripts/reset-demo.ts` → `resetDemoData()`
3. **Server Action:** `/app/actions/demo.ts` → `resetDemoAction()` → `resetDemoData()`
4. **Auto-seed (Local Only):** `src/instrumentation.ts` → runs `seedDatabase()` only when `DATABASE_URL` starts with `"pglite://memory"`
5. **Test Setup:** `src/server/business.test.ts` and `src/server/matches.test.ts` call `seedDatabase()` before tests

### 3.2 Operation Safety
**`seedDatabase()` - Full Initialization**
```typescript
export async function seedDatabase(): Promise<void> {
  await db.transaction(async (tx) => {
    const idByKey = await upsertSeedUsers(tx);      // 1. Create/update 13 accounts
    await clearDemoState(tx, Object.values(idByKey)); // 2. Clear existing demo data
    await writeDemoState(tx, idByKey);              // 3. Write fresh demo state
  });
}
```

**Operations Performed:**
1. **`upsertSeedUsers()`**: Creates or updates 13 user accounts (1 admin + 12 consumers)
   - ✅ **Idempotent:** Uses `.onConflictDoUpdate()` for email uniqueness
   - ✅ **Safe:** Only touches accounts with `email LIKE '%@elitmus-demo.in'`
   - ✅ **Non-destructive:** Never deletes or modifies real user accounts

2. **`clearDemoState()`**: Removes previous demo activity
   - Deletes from: `matchActions`, `chatMessages`, `matches` (where both parties are demo accounts)
   - Deletes from: `walletTransactions`, `grantHistory`, `trustHistory`, `reliabilityHistory`, `storeOrders`, `funnelEvents`
   - ✅ **Scoped:** `WHERE userId IN (demoIds)` - only affects seeded accounts
   - ✅ **Safe:** Cannot accidentally delete real user data

3. **`writeDemoState()`**: Creates scripted demo scenarios
   - Writes initial wallet grants, reliability scores, Arjun's two matches, sample store orders, and funnel events
   - ✅ **Fresh State:** Always creates new records, never updates existing user data

**Verdict:** ✅ **Safe to run multiple times** - Operations are transactional, idempotent, and scoped to demo accounts only.

**`resetDemoData()` - Alias**
```typescript
export async function resetDemoData(): Promise<void> {
  return seedDatabase();
}
```
- Identical to `seedDatabase()`, just a semantic alias used in demo UI
- ✅ Equally safe

### 3.3 Auto-Seeding Behavior
**`src/instrumentation.ts` (lines 76-82):**
```typescript
// Only seed in-memory SQLite
if (process.env.DATABASE_URL?.startsWith("pglite://memory")) {
  globalStore.__veritasLocalReady = (async () => {
    const local = getDb() as unknown as Parameters<typeof migrate>[0];
    await migrate(local, { migrationsFolder: path.join(process.cwd(), "drizzle") });
    const { seedDatabase } = await import("./seed");
    await seedDatabase();
  })();
}
```

**Analysis:**
- ✅ **Safe for Neon:** Auto-seeding **only** runs for `pglite://memory` (local development)
- ✅ **Vercel Preview:** Will NOT auto-seed on Vercel Preview (Neon PostgreSQL connection string does not match pattern)
- ✅ **Explicit Control:** Hosted environments require explicit `npm run seed` execution

---

## 4. Demo Mode Configuration

**`src/config/businessRules.ts`:**
```typescript
export const DEMO_SETTINGS = {
  demoMode: process.env.DEMO_MODE === "true",
  demoTimeTravelEnabled: process.env.DEMO_TIME_TRAVEL === "true",
} as const;
```

**Behavior Changes When `demoMode === true`:**
1. `/login` page displays demo password and persona switcher
2. `/admin` dashboard shows "Reset Demo Data" button
3. Demo actions (`resetDemoAction`, `fastForwardAction`) become accessible
4. UI shows clear "DEMO MODE" indicators

**Current Production Settings:**
- Not explicitly defined in `.env.local` → defaults to `false`
- ✅ Demo UI features will be hidden in production unless explicitly enabled

**Risk Assessment:**
- ⚠️ If `DEMO_MODE=true` is accidentally set in Vercel Preview:
  - Demo password becomes visible to all visitors
  - Admin credentials become publicly known
  - "Reset Demo Data" button allows anyone to wipe demo state
- ✅ If `DEMO_MODE=false` (default):
  - Password still exists in source code but not advertised
  - Admin account still exists with known credentials
  - **Still vulnerable** to attackers who inspect repository

---

## 5. Security Vulnerabilities

### 5.1 Critical Issues

#### **VULN-001: Shared Admin Credentials**
- **Severity:** CRITICAL
- **Description:** Administrator account `founder@elitmus-demo.in` uses the publicly known demo password `"Veritas@123"`
- **Impact:** Complete system compromise in hosted environments
- **Affected Environments:** Any Vercel Preview or production deployment
- **Remediation Priority:** **IMMEDIATE** - Must fix before first deployment

#### **VULN-002: Hardcoded Secrets in Source Code**
- **Severity:** HIGH
- **Description:** `DEMO_PASSWORD = "Veritas@123"` committed to version control
- **Impact:** Credentials accessible to anyone with repository access or via source code inspection
- **CWE Classification:** CWE-798 (Use of Hard-coded Credentials)
- **Remediation Priority:** **HIGH** - Should fix before public repository or Preview deployment

### 5.2 Medium Issues

#### **VULN-003: No Environment-Specific Initialization**
- **Severity:** MEDIUM
- **Description:** No distinction between local development, preview, and production initialization strategies
- **Impact:** Risk of accidentally running full demo seed in production, or forgetting to provision admin account
- **Remediation Priority:** **MEDIUM** - Recommended before production deployment

#### **VULN-004: Demo Mode Detection Bypass**
- **Severity:** LOW
- **Description:** `DEMO_SETTINGS.demoMode` can be enabled in any environment via environment variable
- **Impact:** Could accidentally expose demo password UI in production
- **Remediation Priority:** **LOW** - Mitigated by default `false` value

---

## 6. Safe Deployment Strategy

### 6.1 Three-Tier Initialization Model

**Tier 1: Essential Schema Setup**
- **Purpose:** Ensure database schema is current
- **Scope:** Schema migrations only, no data
- **Command:** `npm run db:push` (or `drizzle-kit push` for CI/CD)
- **Safety:** ✅ Safe for all environments
- **Idempotent:** ✅ Yes

**Tier 2: Administrator Provisioning**
- **Purpose:** Create secure admin account with unique credentials
- **Scope:** Single admin user with strong password
- **Command:** `npm run provision-admin` (new script, requires implementation)
- **Safety:** ✅ Safe with environment-variable credentials
- **Idempotent:** ✅ Should be (upsert-based)
- **Credentials Source:** Environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`)

**Tier 3: Demo Data Seeding (Optional)**
- **Purpose:** Populate fictional users for demonstration purposes
- **Scope:** 12 demo consumer accounts + scripted interactions
- **Command:** `npm run seed-demo` (new script, requires implementation)
- **Safety:** ✅ Safe for preview/demo environments, ⚠️ NOT for production
- **Idempotent:** ✅ Yes (current `seedDatabase()` logic)

### 6.2 Recommended Implementation

#### **Step 1: Separate Admin Provisioning Script**
Create `scripts/provision-admin.ts`:
```typescript
import "dotenv/config";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import bcrypt from "bcryptjs";

async function provisionAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error("❌ ADMIN_EMAIL and ADMIN_PASSWORD environment variables required");
    process.exit(1);
  }

  if (password === "Veritas@123") {
    console.error("❌ Cannot use demo password for admin account");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await db.insert(users)
    .values({
      email,
      passwordHash,
      role: "admin",
      firstName: "Administrator",
      lastName: "",
    })
    .onConflictDoUpdate({
      target: users.email,
      set: { passwordHash, role: "admin" }, // Ensure role is admin even if account exists
    });

  console.log(`✅ Admin account provisioned: ${email}`);
}

provisionAdmin().catch(console.error);
```

#### **Step 2: Separate Demo Seeding Script**
Refactor `src/db/seed.ts` to split out demo seeding:
```typescript
/** Seeds ONLY the 12 demo consumer accounts (excludes founder@elitmus-demo.in) */
export async function seedDemoAccounts(): Promise<void> {
  await db.transaction(async (tx) => {
    // Upsert only SEED_PROFILES, not SEED_ADMIN
    const idByKey = await upsertDemoUsers(tx);
    await clearDemoState(tx, Object.values(idByKey));
    await writeDemoState(tx, idByKey);
  });
}

async function upsertDemoUsers(tx: Tx): Promise<Record<string, string>> {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const rows = await tx.insert(users)
    .values(SEED_PROFILES.map((p) => ({ /* ... existing logic ... */ })))
    .onConflictDoUpdate({ /* ... */ })
    .returning({ key: users.email, id: users.id });
  // ... rest of existing logic
}
```

#### **Step 3: Update Package.json Scripts**
```json
{
  "scripts": {
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio",
    "provision-admin": "tsx scripts/provision-admin.ts",
    "seed-demo": "tsx scripts/seed-demo.ts",
    "seed": "npm run provision-admin && npm run seed-demo"
  }
}
```

### 6.3 Vercel Preview Deployment Commands

#### **Initial Deployment (One-Time Setup)**
```bash
# 1. Push schema to Neon database
npm run db:push

# 2. Provision admin account with secure credentials
# (Store ADMIN_EMAIL and ADMIN_PASSWORD in Vercel environment variables)
npm run provision-admin

# 3. (Optional) Seed demo accounts for preview environment
npm run seed-demo
```

#### **Vercel Environment Variables**
Configure in Vercel Project Settings → Environment Variables:
```plaintext
DATABASE_URL=postgresql://...@ep-plain-night-biqqt9cd-pooler.c-5.ap-southeast-1.aws.neon.tech/...
ADMIN_EMAIL=admin@your-domain.com
ADMIN_PASSWORD=<strong-unique-password>  # NEVER use "Veritas@123"
DEMO_MODE=false  # Set to "true" only for internal demo previews
NEXTAUTH_SECRET=<generated-secret>
NEXTAUTH_URL=https://veritas-git-feature-preview.vercel.app
```

**Security Best Practices:**
- ✅ Use Vercel's encrypted environment variables for `ADMIN_PASSWORD`
- ✅ Generate admin password with: `openssl rand -base64 32`
- ✅ Restrict `ADMIN_EMAIL` to your organization's domain
- ✅ Set `DEMO_MODE=false` for all public previews
- ✅ Only enable demo mode for internal stakeholder reviews

#### **Subsequent Deployments**
```bash
# Schema changes only - no re-seeding needed
npm run db:push
```

---

## 7. Current State Risk Assessment

### 7.1 Is It Safe to Run `npm run seed` on Neon Now?

**Answer:** ⚠️ **CONDITIONALLY SAFE** - with significant caveats:

**✅ Safe aspects:**
- Seeding logic will not corrupt real user data
- Operations are scoped to `@elitmus-demo.in` accounts only
- Idempotent - safe to run multiple times
- Transactional - will rollback on error

**⚠️ Risk aspects:**
- **Creates admin account with known password** (`founder@elitmus-demo.in` / `Veritas@123`)
- If Vercel Preview URL is shared publicly, anyone can log in as admin
- Creates 12 demo accounts with known password (acceptable for demo, but should be clearly labeled)

**Recommendation:**
- **DO NOT** run `npm run seed` as-is for Vercel Preview
- **IMPLEMENT** admin provisioning separation first
- **THEN** run:
  ```bash
  npm run db:push                    # 1. Push schema
  ADMIN_EMAIL=admin@your-domain.com \
  ADMIN_PASSWORD=<secure-password> \
  npm run provision-admin            # 2. Create secure admin
  npm run seed-demo                   # 3. (Optional) Add demo accounts
  ```

### 7.2 Risk Matrix

| Scenario | Risk Level | Justification |
|----------|------------|---------------|
| Run `npm run seed` locally (pglite://memory) | **LOW** | Auto-seeds safely, no external access |
| Run `npm run seed` on Neon (private dev) | **LOW** | Database not publicly accessible |
| Run `npm run seed` on Vercel Preview (internal) | **MEDIUM** | Known admin password, but limited audience |
| Run `npm run seed` on Vercel Preview (public) | **CRITICAL** | Public admin compromise |
| Run `npm run seed` on Production | **CRITICAL** | Never acceptable |

---

## 8. Recommended Action Plan

### Phase 1: Immediate (Before Any Hosted Deployment) ⚡
- [ ] **BLOCKER**: Implement `scripts/provision-admin.ts` with environment-variable credentials
- [ ] **BLOCKER**: Refactor `src/db/seed.ts` to exclude `SEED_ADMIN` from demo seeding
- [ ] **BLOCKER**: Update `package.json` scripts: `provision-admin`, `seed-demo`, `seed`
- [ ] **BLOCKER**: Configure Vercel environment variables for `ADMIN_EMAIL` and `ADMIN_PASSWORD`
- [ ] **BLOCKER**: Test admin provisioning script locally against Neon database
- [ ] **BLOCKER**: Document safe deployment procedure in `README.md`

### Phase 2: Before Preview Deployment 🔧
- [ ] Run `npm run db:push` to synchronize schema
- [ ] Run `npm run provision-admin` with secure credentials from Vercel environment
- [ ] Verify admin login with new credentials
- [ ] (Optional) Run `npm run seed-demo` to populate demo accounts
- [ ] Set `DEMO_MODE=false` in Vercel environment variables (unless internal demo)
- [ ] Test that `/login` does NOT display demo password when demo mode is off

### Phase 3: Longer-Term Improvements 📋
- [ ] Move `DEMO_PASSWORD` to environment variable (instead of source code constant)
- [ ] Add `ENVIRONMENT` check to prevent demo seeding in production
- [ ] Implement database backup/restore for demo state management
- [ ] Add audit logging for admin account access
- [ ] Consider rotating demo password periodically for internal demos
- [ ] Add rate limiting to login endpoint (prevent brute force)
- [ ] Implement IP allowlist for `/admin` routes in production

---

## 9. Alternative Approaches Considered

### Option A: Keep Current Seed Script (Rejected)
**Rationale:** Unacceptable security risk for hosted deployment
**Verdict:** ❌ Not recommended

### Option B: Disable Admin Seeding Entirely (Rejected)
**Rationale:** Requires manual database manipulation to create first admin
**Verdict:** ❌ Impractical for CI/CD and preview deployments

### Option C: Use GitHub Secrets in CI/CD (Partial)
**Rationale:** Good for GitHub Actions, but Vercel deployments need Vercel environment variables
**Verdict:** ✅ Use in combination with Vercel environment variables

### Option D: Implement Three-Tier Model (Recommended) ✅
**Rationale:**
- Clear separation of concerns
- Environment-specific initialization
- Secure admin provisioning via environment variables
- Preserves demo functionality for internal testing
**Verdict:** ✅ **RECOMMENDED** - Balances security and usability

---

## 10. Testing Checklist

Before deploying to Vercel Preview:

**Schema Migration:**
- [ ] `npm run db:push` succeeds without errors
- [ ] Drizzle Studio (`npm run db:studio`) shows correct schema
- [ ] All 12 tables exist: users, profiles, matches, etc.

**Admin Provisioning:**
- [ ] `scripts/provision-admin.ts` exists and loads environment variables correctly
- [ ] Script rejects `DEMO_PASSWORD` as admin password
- [ ] Script creates admin account with correct role
- [ ] Script is idempotent (can run multiple times)
- [ ] Can log in with new admin credentials
- [ ] Admin account has access to `/admin` dashboard

**Demo Seeding (Optional):**
- [ ] `scripts/seed-demo.ts` exists and excludes admin account
- [ ] Script creates 12 demo consumer accounts
- [ ] Demo accounts have correct profiles, matches, wallet balances
- [ ] `npm run seed-demo` is idempotent
- [ ] Demo accounts can log in with `DEMO_PASSWORD` (if demo mode enabled)

**Security Validation:**
- [ ] `DEMO_MODE=false` in Vercel environment variables
- [ ] `/login` page does NOT show demo password when demo mode is off
- [ ] Admin account does NOT use `"Veritas@123"` password
- [ ] Vercel environment variable `ADMIN_PASSWORD` is set to strong unique value
- [ ] No plain-text passwords in Vercel logs or deployment output

**Functionality Validation:**
- [ ] Can create new user via sign-up flow
- [ ] New users do NOT interfere with demo accounts
- [ ] Demo state reset (`resetDemoData()`) only affects demo accounts
- [ ] Admin can access all admin dashboard sections

---

## 11. Conclusion

The existing database seeding implementation in Beyond the Swipe is **well-architected for safety and idempotency**, but **requires immediate security hardening before hosted deployment**. The critical issue is the shared admin password (`"Veritas@123"`) that is publicly visible in source code.

**Current State:** ✅ Safe for local development, ❌ Unsafe for hosted deployment
**Required Action:** Implement three-tier initialization (schema → admin → demo)
**Timeline:** Mandatory before Vercel Preview deployment
**Complexity:** Low - estimated 1-2 hours of implementation and testing

Once the recommended changes are implemented, the deployment will be **production-ready** with clear separation between essential initialization, secure administration, and optional demonstration features.

---

## Appendix A: File References

**Seeding Logic:**
- `src/db/seed.ts` - Main seeding implementation (214 lines)
- `scripts/seed.ts` - CLI wrapper for `seedDatabase()`
- `scripts/reset-demo.ts` - CLI wrapper for `resetDemoData()`

**Seed Data Definitions:**
- `src/data/seedProfiles.ts` - `DEMO_PASSWORD`, `SEED_ADMIN`, `SEED_PROFILES` (12 users), `SPARE_REGISTRY_IDS`

**Entry Points:**
- `src/instrumentation.ts` - Auto-seeds for `pglite://memory` only
- `src/app/actions/demo.ts` - Server actions: `resetDemoAction()`, `fastForwardAction()`
- `src/server/business.test.ts` - Test setup: `beforeEach(seedDatabase)`
- `src/server/matches.test.ts` - Test setup: `beforeEach(seedDatabase)`

**Configuration:**
- `src/config/businessRules.ts` - `DEMO_SETTINGS` (demoMode, demoTimeTravelEnabled)
- `drizzle.config.ts` - Database connection configuration (Neon PostgreSQL)
- `.env.local` - Local environment variables (not checked into Git)

**Database Schema:**
- `src/db/schema.ts` - 12 tables: users, profiles, matches, matchActions, chatMessages, walletTransactions, grantHistory, trustHistory, reliabilityHistory, storeOrders, funnelEvents, cohorts

---

**Report Prepared By:** Kiro AI Development Environment
**Repository:** c:\Users\omkar\OneDrive\Desktop\Veritas
**Branch:** feature/beyond-the-swipe
**Last Commit:** 2026-12-06 (Milestone 9 Final Release Audit Complete)
