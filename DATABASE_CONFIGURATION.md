# Database Configuration Guide

**Date:** 2026-12-06
**Status:** ⚠️ **IMPORTANT - PRODUCTION BRANCH DETECTED**

---

## ⚠️ Current Configuration Warning

Your current `.env.local` file contains a connection to the **PRODUCTION** Neon branch:

```
NEON_BRANCH=production
NEON_BRANCH_ID=br-tiny-grass-binl8l17
```

**This means:**
- Any database operations (push, seed, reset) will affect your PRODUCTION database
- Running `npm run db:push` will modify production schema
- Running `npm run seed-demo` will add fictional accounts to production
- Running `npm run provision-admin` will create/update production admin account

**⚠️ DO NOT proceed with database initialization until you:**
1. Create a separate preview/development Neon branch, OR
2. Explicitly confirm you intend to modify the production database

---

## Recommended Setup: Separate Database Branches

### Step 1: Create Preview Branch in Neon

1. Go to [Neon Console](https://console.neon.tech)
2. Select your project
3. Navigate to **Branches** tab
4. Click **Create Branch**
5. Configure:
   - Name: `preview` or `development`
   - Parent: `production` (to copy schema)
   - Compute settings: Use smaller tier for cost savings
6. Click **Create**

### Step 2: Get Preview Connection String

1. In the new branch, go to **Connection Details**
2. Copy the **Pooled connection** string
3. It should look like:
   ```
   postgresql://user:password@ep-preview-123-pooler.region.aws.neon.tech/dbname?sslmode=require
   ```

### Step 3: Update `.env.local`

Replace your current `.env.local` with the preview connection string:

```env
# PREVIEW BRANCH (safe for testing and development)
DATABASE_URL="postgresql://user:password@ep-preview-123-pooler.region.aws.neon.tech/dbname?sslmode=require"

# Optional: Unpooled connection
DATABASE_URL_UNPOOLED="postgresql://user:password@ep-preview-123.region.aws.neon.tech/dbname?sslmode=require"

# Neon metadata (auto-updated by CLI)
NEON_BRANCH=preview
NEON_BRANCH_ID=br-preview-123
NEON_FUNCTION_HOST_SUFFIX=.compute.region.aws.neon.tech

# Admin credentials (required for provision-admin)
# Generate password with: openssl rand -base64 32
ADMIN_EMAIL=admin@your-domain.com
ADMIN_PASSWORD=<strong-password-here>

# Session secret (required for Next.js)
# Generate with: openssl rand -base64 32
SESSION_SECRET=<32-char-secret-here>

# Demo mode (optional, default: false)
DEMO_MODE=true
```

### Step 4: Verify Configuration

```bash
# Check which branch you're connected to
npm run db:push -- --dry-run

# Or inspect environment directly
node -e "require('./scripts/load-env'); console.log('Branch:', process.env.NEON_BRANCH)"
```

---

## Environment Variable Loading Behavior

### Loading Priority

All database scripts use a consistent environment loading strategy:

1. **Already-set environment variables** (highest priority)
   - Vercel environment variables
   - Shell exports: `export DATABASE_URL=...`
   - CI/CD variables

2. **`.env.local`** (local development overrides)
   - Gitignored - never committed
   - Per-developer configuration
   - Used for preview/development branches

3. **`.env`** (defaults, lowest priority)
   - Should be gitignored or contain only examples
   - Fallback for CI environments without .env.local

### Key Principle: No Overwrites

The `load-env.ts` module uses `override: false`, meaning:
- If `DATABASE_URL` is already set in your shell, `.env.local` will NOT override it
- Vercel environment variables always take precedence
- Local files cannot accidentally overwrite production configuration

### Scripts Using Environment Loader

All these scripts import `./load-env` for consistent behavior:

- ✅ `scripts/provision-admin.ts`
- ✅ `scripts/seed-demo.ts`
- ✅ `scripts/seed.ts`
- ✅ `scripts/reset-demo.ts`
- ✅ `drizzle.config.ts`

---

## Safe Initialization Commands

**⚠️ ONLY run these commands after confirming your `.env.local` points to a preview/development branch!**

### Verify Current Configuration

```bash
# Check which database you're connected to
node -e "require('./scripts/load-env'); console.log('DATABASE_URL:', process.env.DATABASE_URL?.split('@')[1]?.split('/')[0])"

# Should output something like:
# DATABASE_URL: ep-preview-123-pooler.region.aws.neon.tech

# If you see "ep-plain-night-biqqt9cd-pooler" - that's PRODUCTION!
```

### Initialize Preview Database

Once you've confirmed you're on a preview branch:

```bash
# 1. Push schema to preview database
npm run db:push

# 2. Create admin account with strong password
# Generate password first:
openssl rand -base64 32  # Copy this output

# Add to .env.local:
# ADMIN_EMAIL=preview-admin@your-domain.com
# ADMIN_PASSWORD=<paste-generated-password>

# Then provision:
npm run provision-admin

# 3. (Optional) Seed demo accounts for testing
npm run seed-demo
```

### Verify Initialization

```bash
# Option 1: Use Neon SQL Editor
# - Go to Neon Console → SQL Editor
# - Select your preview branch
# - Run: SELECT email, role FROM users WHERE role = 'admin';

# Option 2: Use psql (if installed)
psql $DATABASE_URL -c "SELECT email, role FROM users WHERE role = 'admin';"

# Expected output:
#          email           | role
# ------------------------+-------
#  preview-admin@your...  | admin
```

---

## Production Deployment Configuration

**For production deployments on Vercel:**

### Vercel Environment Variables

Do NOT use `.env.local` for production. Instead, configure in Vercel Project Settings:

```env
# Production database (from production Neon branch)
DATABASE_URL=postgresql://user:password@ep-plain-night-biqqt9cd-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require

# Unique production admin credentials
ADMIN_EMAIL=admin@your-production-domain.com
ADMIN_PASSWORD=<unique-strong-password-different-from-preview>

# Production session secret
SESSION_SECRET=<unique-production-secret>

# Disable demo mode in production
DEMO_MODE=false
DEMO_TIME_TRAVEL=false
```

### Production Initialization

```bash
# After deploying to Vercel and setting environment variables:

# Option 1: From Vercel CLI
vercel env pull .env.production  # Download production env vars
source .env.production  # Load them
npm run db:push  # Push schema
npm run provision-admin  # Create production admin
# DO NOT run seed-demo in production!

# Option 2: From Vercel Dashboard
# - Go to Project Settings → Environment Variables
# - Ensure ADMIN_EMAIL and ADMIN_PASSWORD are set
# - Use Vercel Functions to run provisioning:
#   vercel run provision-admin
```

---

## Troubleshooting

### "DATABASE_URL environment variable is required"

**Cause:** `.env.local` not found or DATABASE_URL not set

**Solution:**
```bash
# Check if .env.local exists
ls -la .env.local

# If not, copy from example:
cp .env.local.example .env.local

# Edit .env.local and add your database connection string
```

### "ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required"

**Cause:** Admin credentials not set in `.env.local`

**Solution:**
```bash
# Generate a strong password
openssl rand -base64 32

# Add to .env.local:
echo 'ADMIN_EMAIL=admin@your-domain.com' >> .env.local
echo 'ADMIN_PASSWORD=<paste-generated-password>' >> .env.local

# Then run provision-admin again
npm run provision-admin
```

### "Cannot use common or demo password for admin account"

**Cause:** Trying to use `Veritas@123` or other weak password for admin

**Solution:**
```bash
# Generate a strong password (at least 12 characters)
openssl rand -base64 32

# Update ADMIN_PASSWORD in .env.local with the generated password
```

### "Failed to provision admin account" (database connection error)

**Cause:** Cannot connect to database

**Solution:**
```bash
# 1. Verify DATABASE_URL is correct
node -e "require('./scripts/load-env'); console.log(process.env.DATABASE_URL)"

# 2. Check network connectivity
ping $(echo $DATABASE_URL | sed 's/.*@\([^/]*\).*/\1/')

# 3. If DNS timeout, try Google DNS:
# Windows PowerShell:
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses ("8.8.8.8","8.8.4.4")

# 4. Check firewall rules (may need VPN or different network)
```

### Scripts still using old `dotenv/config` import

**Cause:** Old version of scripts before environment loading fix

**Solution:**
```bash
# Verify all scripts use load-env:
grep -r "import \"dotenv/config\"" scripts/
# Should return NO results

grep -r "import \"./load-env\"" scripts/
# Should return ALL script files

# If not, the fix wasn't applied correctly
```

---

## Environment Files Reference

### `.env.local` (Gitignored)
- **Location:** Repository root
- **Purpose:** Local development configuration
- **Contains:** Preview database URL, admin credentials, local secrets
- **Git Status:** ❌ Ignored (never committed)
- **Example:** `.env.local.example`

### `.env.local.example` (Committed)
- **Location:** Repository root
- **Purpose:** Template for `.env.local`
- **Contains:** Placeholder values and documentation
- **Git Status:** ✅ Committed (safe to share)
- **Usage:** `cp .env.local.example .env.local`

### `.env.example` (Committed)
- **Location:** Repository root
- **Purpose:** Minimal example for quick start
- **Contains:** DATABASE_URL and SESSION_SECRET placeholders
- **Git Status:** ✅ Committed (safe to share)
- **Usage:** Reference for required variables

### `.env` (Should be Gitignored)
- **Location:** Repository root (may not exist)
- **Purpose:** Default fallback for CI/testing
- **Contains:** Defaults or CI-specific configuration
- **Git Status:** ❌ Should be ignored
- **Note:** Not currently used, .env.local takes precedence

---

## Security Checklist

Before initializing any database:

- [ ] Confirm `.env.local` points to preview/development branch (NOT production)
- [ ] Verify `NEON_BRANCH` is NOT "production"
- [ ] Generate unique strong password for ADMIN_PASSWORD
- [ ] Never use `Veritas@123` for admin accounts
- [ ] Ensure `.env.local` is gitignored
- [ ] Do not commit credentials to version control
- [ ] Use separate databases for local/preview/production
- [ ] Rotate admin passwords regularly
- [ ] Store production credentials in Vercel environment variables only

---

## Quick Reference

```bash
# Check current configuration
node -e "require('./scripts/load-env'); console.log('Branch:', process.env.NEON_BRANCH)"

# Verify you're NOT on production
node -e "require('./scripts/load-env'); console.log('Safe to modify:', process.env.NEON_BRANCH !== 'production')"

# Initialize preview database (after confirming branch)
npm run db:push
npm run provision-admin
npm run seed-demo  # Optional

# Check admin account was created
psql $DATABASE_URL -c "SELECT email, role FROM users WHERE role = 'admin';"
```

---

**Last Updated:** 2026-12-06
**Configuration Status:** ⚠️ **PRODUCTION BRANCH - CREATE PREVIEW BRANCH BEFORE PROCEEDING**
