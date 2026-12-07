# Quick Start Commands - Database Initialization

**⚠️ PRODUCTION BRANCH WARNING**

Your current `.env.local` points to the **PRODUCTION** Neon branch!

```bash
# Check current configuration
npx tsx -e "import './scripts/load-env'; console.log('Branch:', process.env.NEON_BRANCH, '- Safe:', process.env.NEON_BRANCH !== 'production')"
```

**If output shows "Branch: production - Safe: false":**
🛑 **STOP!** Create a preview Neon branch first (see `DATABASE_CONFIGURATION.md`)

---

## Safe Initialization (After Preview Branch Created)

### 1. Configure `.env.local`

```bash
# Copy template
cp .env.local.example .env.local

# Edit .env.local and set:
# - DATABASE_URL=<preview-branch-pooled-connection-string>
# - ADMIN_EMAIL=preview-admin@your-domain.com
# - ADMIN_PASSWORD=<generate with: openssl rand -base64 32>
# - SESSION_SECRET=<generate with: openssl rand -base64 32>
```

### 2. Verify Configuration

```bash
# Must output "Safe: true" before proceeding!
npx tsx -e "import './scripts/load-env'; console.log('Branch:', process.env.NEON_BRANCH, '- Safe:', process.env.NEON_BRANCH !== 'production')"
```

### 3. Initialize Database

```bash
# Push schema
npm run db:push

# Create admin account
npm run provision-admin

# (Optional) Seed demo data
npm run seed-demo
```

### 4. Verify Initialization

```bash
# Check admin account exists (requires psql)
psql $DATABASE_URL -c "SELECT email, role FROM users WHERE role = 'admin';"

# Or use Neon SQL Editor in browser
# Go to Neon Console → SQL Editor → Run:
# SELECT email, role FROM users WHERE role = 'admin';
```

---

## Environment Loading Test

```bash
# Test environment loading
npx tsx -e "import './scripts/load-env'; console.log('DATABASE_URL:', !!process.env.DATABASE_URL); console.log('ADMIN_EMAIL:', !!process.env.ADMIN_EMAIL); console.log('ADMIN_PASSWORD:', !!process.env.ADMIN_PASSWORD);"

# Expected output:
# ◇ injected env (7) from .env.local
# DATABASE_URL: true
# ADMIN_EMAIL: true
# ADMIN_PASSWORD: true
```

---

## Generate Strong Credentials

```bash
# Generate admin password
openssl rand -base64 32

# Generate session secret
openssl rand -base64 32
```

---

## Troubleshooting

### "DATABASE_URL environment variable is required"
```bash
# Check if .env.local exists
ls -la .env.local

# If not, copy template
cp .env.local.example .env.local

# Edit and add DATABASE_URL
```

### "ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required"
```bash
# Add to .env.local:
echo "ADMIN_EMAIL=admin@your-domain.com" >> .env.local
echo "ADMIN_PASSWORD=$(openssl rand -base64 32)" >> .env.local
```

### "Cannot use common or demo password"
```bash
# Generate new strong password
openssl rand -base64 32

# Update ADMIN_PASSWORD in .env.local with generated password
```

---

## Full Documentation

- `DATABASE_CONFIGURATION.md` - Complete configuration guide with preview branch setup
- `ENVIRONMENT_LOADING_FIX.md` - Technical details of environment loading implementation
- `.env.local.example` - Configuration template with all options
- `DEPLOYMENT_GUIDE.md` - Production deployment procedures

---

**Last Updated:** 2026-12-06
**Status:** ⚠️ Preview branch configuration required before safe initialization
