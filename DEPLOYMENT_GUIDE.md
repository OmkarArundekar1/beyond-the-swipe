# Beyond the Swipe - Deployment Guide

**Date:** 2026-12-06
**Version:** 1.0.0
**Target:** Vercel Preview / Production (Neon PostgreSQL)

---

## Overview

This guide covers secure initialization and deployment of Beyond the Swipe to hosted environments (Vercel Preview or Production) using Neon PostgreSQL as the database backend.

**Security Model:**
- Administrator accounts use unique strong passwords from environment variables
- Demo accounts (fictional profiles) use a shared password only for internal testing
- Production deployments should disable demo mode (`DEMO_MODE=false`)
- All credentials are managed through Vercel's encrypted environment variables

---

## Prerequisites

1. **Neon PostgreSQL database** provisioned and connection string ready
2. **Vercel project** created and linked to this repository
3. **Admin credentials** prepared:
   ```bash
   # Generate a strong password
   openssl rand -base64 32
   ```
4. **Node.js 22.x** installed locally for initialization scripts

---

## Initial Database Setup

### Step 1: Configure Environment Variables

Add these variables in Vercel Project Settings → Environment Variables:

```env
# Database (required)
DATABASE_URL=postgresql://user:password@host.neon.tech/dbname?sslmode=require

# Admin Account (required for hosted environments)
ADMIN_EMAIL=admin@your-domain.com
ADMIN_PASSWORD=<paste-generated-strong-password>

# Session Security (required)
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>
NEXTAUTH_URL=https://your-preview-or-production-url.vercel.app

# Demo Mode (optional, default: false)
DEMO_MODE=false  # Set to "true" only for internal demo previews

# Demo Time Travel (optional, default: false)
DEMO_TIME_TRAVEL=false  # Only works when DEMO_MODE=true
```

**Security Notes:**
- Never use `Veritas@123` for `ADMIN_PASSWORD`
- Store passwords in Vercel's encrypted environment variables only
- Use different passwords for preview and production environments
- Rotate `NEXTAUTH_SECRET` if credentials are compromised

### Step 2: Push Database Schema

From your local development machine (requires `.env.local` with `DATABASE_URL`):

```bash
# Install dependencies if not already done
npm install

# Push schema to Neon database
npm run db:push
```

**Expected output:**
```
Pulling schema from database...
Validating schema...
No schema changes detected
✓ Schema is up to date
```

**If blocked by DNS/firewall issues:**
- Verify `DATABASE_URL` is correct
- Check that your network allows connections to Neon (port 5432)
- Try from a different network or use a VPN
- See `DB_PUSH_INVESTIGATION_REPORT.md` for troubleshooting

### Step 3: Provision Admin Account

**Option A: From local machine (recommended for first deployment):**

```bash
# Set credentials for this session only
export ADMIN_EMAIL=admin@your-domain.com
export ADMIN_PASSWORD=$(openssl rand -base64 32)

# Provision admin account
npm run provision-admin
```

**Expected output:**
```
✅ Administrator account provisioned successfully
   Email: admin@your-domain.com
   Role: admin
   User ID: <uuid>

   You can now log in with the provided credentials.
```

**Option B: From Vercel CLI (for CI/CD):**

```bash
# Set environment variables in Vercel
vercel env add ADMIN_EMAIL production
vercel env add ADMIN_PASSWORD production

# Run provisioning via Vercel CLI
vercel run provision-admin
```

**Security Validation:**
- ✅ Script rejects passwords shorter than 12 characters
- ✅ Script rejects demo password `Veritas@123`
- ✅ Script rejects common weak passwords (`password`, `admin`, `123456`)
- ✅ Idempotent - safe to run multiple times (updates existing admin)

### Step 4: Seed Demo Data (Optional)

**Only for preview/demo environments** where you want fictional profiles for demonstration:

```bash
npm run seed-demo
```

**Expected output:**
```
✅ Demo accounts seeded successfully.
   15 fictional consumer profiles are ready.
   Demo state includes:
     - Arjun: Co-Op in progress with Meera, chat with Kavya
     - Rohan: Invitation from Nandini (recovery path)
     - Sample orders, funnel events, and reliability history

   Enable demo mode by setting DEMO_MODE=true in environment.
```

**When to seed demo data:**
- ✅ Internal preview environments for stakeholder reviews
- ✅ Demo environments for user testing or presentations
- ❌ Production environments (never seed fictional data in production)

**Security Notes:**
- Demo accounts use email pattern `*@elitmus-demo.in`
- Demo accounts are marked with `isDemo: true` in database
- Demo seeding NEVER creates or modifies admin accounts
- Demo data can be reset at any time with `npm run seed-demo` (idempotent)

---

## Deployment to Vercel

### First Deployment

1. **Ensure database is initialized** (Steps 1-3 above)
2. **Commit and push** your code to GitHub/GitLab
3. **Vercel auto-deploys** from connected repository
4. **Verify deployment:**
   ```bash
   curl https://your-preview-url.vercel.app/api/health
   ```
5. **Test admin login:**
   - Navigate to `/login`
   - Use `ADMIN_EMAIL` and `ADMIN_PASSWORD` from environment variables
   - Verify access to `/admin` dashboard

### Subsequent Deployments

Schema changes are automatically applied via `drizzle-kit push` during build.

**For database schema changes:**
```bash
# Generate migration (optional, for review)
npm run db:generate

# Push schema changes
npm run db:push
```

**For demo data updates:**
```bash
# Re-seed demo accounts (safe to run multiple times)
npm run seed-demo
```

**Admin account updates:**
```bash
# Update admin email or password
ADMIN_EMAIL=new-admin@domain.com \
ADMIN_PASSWORD=<new-strong-password> \
npm run provision-admin
```

---

## Environment-Specific Configuration

### Local Development (PGlite)

**Automatic seeding with legacy admin account:**

```bash
# Uses in-memory database, auto-seeds demo + admin
npm run dev:local
```

**Local admin credentials (dev only):**
- Email: `founder@elitmus-demo.in`
- Password: `Veritas@123`
- **WARNING:** Never use these credentials in hosted environments

### Preview Deployment (Vercel)

**Recommended configuration:**

```env
DATABASE_URL=postgresql://...@preview-db.neon.tech/preview
ADMIN_EMAIL=preview-admin@your-domain.com
ADMIN_PASSWORD=<unique-strong-password>
DEMO_MODE=true  # Show demo personas on login page
DEMO_TIME_TRAVEL=true  # Enable fast-forward feature
```

**Use cases:**
- Stakeholder reviews
- User acceptance testing
- Feature demonstrations

### Production Deployment

**Recommended configuration:**

```env
DATABASE_URL=postgresql://...@prod-db.neon.tech/production
ADMIN_EMAIL=admin@your-domain.com
ADMIN_PASSWORD=<unique-strong-password>
DEMO_MODE=false  # Hide demo features
DEMO_TIME_TRAVEL=false  # Disable time travel
```

**Security hardening:**
- Use separate Neon database (not shared with preview)
- Rotate `ADMIN_PASSWORD` regularly
- Enable Vercel's IP allowlist for `/admin` routes
- Monitor admin access logs in `/admin` dashboard
- Never seed demo data in production

---

## Security Best Practices

### Password Management

1. **Generate strong passwords:**
   ```bash
   openssl rand -base64 32
   ```

2. **Never commit credentials to Git:**
   - Use `.env.local` for local development (gitignored)
   - Use Vercel environment variables for hosted environments
   - Rotate passwords if accidentally exposed

3. **Separate credentials per environment:**
   - Local: `Veritas@123` (demo only, acceptable)
   - Preview: Unique strong password
   - Production: Different unique strong password

### Admin Account Protection

1. **Email verification:**
   - Use organization email domain
   - Avoid personal email addresses
   - Consider using a team alias (e.g., `admin@company.com`)

2. **Access logging:**
   - Admin actions are logged in `/admin` dashboard
   - Review audit logs regularly
   - Report anomalies immediately

3. **Role separation:**
   - Never use admin account for consumer features
   - Create separate consumer accounts for testing matching/chat

### Demo Mode Safety

1. **Disable in production:**
   ```env
   DEMO_MODE=false
   ```

2. **When enabled (preview only):**
   - Clearly label environment as "Demo" or "Preview"
   - Restrict access to internal team members
   - Use Vercel's password protection for preview deployments

3. **Demo account credentials:**
   - Are intentionally shared for demonstration
   - Should never be used for admin accounts
   - Are marked with `isDemo: true` in database

---

## Troubleshooting

### Admin provisioning fails with "Cannot use demo password"

**Problem:** Attempting to provision admin with `Veritas@123`

**Solution:**
```bash
# Generate a strong password
ADMIN_PASSWORD=$(openssl rand -base64 32)
echo $ADMIN_PASSWORD  # Save this somewhere secure
npm run provision-admin
```

### "ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required"

**Problem:** Environment variables not set

**Solution:**
```bash
# For local testing
export ADMIN_EMAIL=admin@example.com
export ADMIN_PASSWORD=your-strong-password-here
npm run provision-admin

# For Vercel
vercel env add ADMIN_EMAIL
vercel env add ADMIN_PASSWORD
```

### Cannot log in as admin after provisioning

**Verification steps:**
1. Check environment variables are set in Vercel:
   ```bash
   vercel env ls
   ```

2. Verify admin account exists:
   ```bash
   # Connect to Neon database
   psql $DATABASE_URL
   SELECT email, role FROM users WHERE role = 'admin';
   ```

3. Try provisioning again (idempotent):
   ```bash
   npm run provision-admin
   ```

### Demo data not appearing

**Problem:** Demo personas not visible on login page

**Solution:**
1. Verify `DEMO_MODE=true` in environment variables
2. Check demo accounts exist:
   ```bash
   psql $DATABASE_URL
   SELECT email FROM users WHERE is_demo = true;
   ```
3. Re-seed if needed:
   ```bash
   npm run seed-demo
   ```

### Database push fails with DNS timeout

**Problem:** Network/firewall blocking Neon connection

**Solution:** See `DB_PUSH_INVESTIGATION_REPORT.md` for detailed troubleshooting:
- Try from different network
- Use Google DNS (8.8.8.8)
- Check corporate firewall rules
- Contact network administrator

---

## Rollback Procedures

### Revert admin credentials

```bash
# Provision with previous credentials
ADMIN_EMAIL=old-admin@domain.com \
ADMIN_PASSWORD=<previous-password> \
npm run provision-admin
```

### Reset demo data to initial state

```bash
# Clears and recreates demo accounts and interactions
npm run seed-demo
```

### Full database rollback

If you need to completely reset the database:

```bash
# 1. Drop all tables (DESTRUCTIVE)
psql $DATABASE_URL -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# 2. Push schema
npm run db:push

# 3. Provision admin
npm run provision-admin

# 4. (Optional) Seed demo data
npm run seed-demo
```

**WARNING:** This deletes ALL data including real user accounts. Only use for preview/dev environments.

---

## Verification Checklist

Before considering deployment complete:

### Database Schema
- [ ] `npm run db:push` succeeds without errors
- [ ] All 12 tables exist (check with Drizzle Studio or psql)
- [ ] Foreign key constraints are correct

### Admin Account
- [ ] `npm run provision-admin` succeeds
- [ ] Admin can log in at `/login`
- [ ] Admin has access to `/admin` dashboard
- [ ] Admin email matches `ADMIN_EMAIL` environment variable
- [ ] Admin password is NOT `Veritas@123`

### Demo Data (if applicable)
- [ ] `npm run seed-demo` succeeds
- [ ] 15 demo accounts exist with `is_demo = true`
- [ ] No admin account created by demo seeding
- [ ] Arjun has Co-Op in progress and open chat
- [ ] Rohan has invitation from Nandini

### Security
- [ ] `DEMO_MODE=false` for production
- [ ] Admin password stored in encrypted Vercel environment variables
- [ ] No passwords in Git history or logs
- [ ] `founder@elitmus-demo.in` does NOT exist in hosted database (unless using legacy local dev)

### Functionality
- [ ] Application builds successfully (`npm run build`)
- [ ] All tests pass (`npm test`)
- [ ] TypeScript compiles without errors (`npm run typecheck`)
- [ ] Can create new user via sign-up flow
- [ ] Demo state reset works (if demo mode enabled)

---

## Maintenance

### Regular Tasks

**Monthly:**
- Review admin access logs in `/admin` dashboard
- Verify no unauthorized admin accounts exist
- Check demo account cleanup (if enabled)

**Quarterly:**
- Rotate admin password
- Review and update security policies
- Audit environment variables across environments

**After Security Incident:**
- Rotate all credentials immediately
- Review audit logs for suspicious activity
- Update passwords and secrets
- Notify affected users if data exposure occurred

---

## Support

For deployment issues or questions:

1. **Check documentation:**
   - `README.md` - Quick start and architecture
   - `SEEDING_AUDIT_REPORT.md` - Security analysis
   - `DB_PUSH_INVESTIGATION_REPORT.md` - Database connection issues

2. **Review logs:**
   - Vercel deployment logs
   - Database error messages
   - Script output from provisioning/seeding

3. **Verify configuration:**
   - Environment variables in Vercel
   - Database connection string
   - Network/firewall rules

---

**Last Updated:** 2026-12-06
**Document Version:** 1.0.0
**Applies To:** Beyond the Swipe v1.0.0 (Milestone 9 Complete)
