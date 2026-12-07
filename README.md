# Beyond the Swipe

**Meet with intention.** A thoughtful matchmaking platform for verified 2020–2023 graduates.

Beyond the Swipe replaces swipe volume with curated compatibility, practical Co-Op scenarios, intentional conversations, and a refundable commitment deposit that makes mutual effort matter.

---

## Run locally

Use Node.js 22.14.0 (or run `nvm use` if you use Node Version Manager):

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The app uses PGlite for local/serverless-safe persistence. The included scripts are:

```bash
npm run build       # production build and TypeScript validation
npm run typecheck   # TypeScript only
npm test            # focused unit and business-rule tests
```

---

## Database initialization

### Local development (PGlite)
Run `npm run dev` or `npm run dev:local`. The database auto-seeds with demo accounts including a local admin (`founder@elitmus-demo.in` / `Veritas@123`).

### Hosted deployment (Neon PostgreSQL)

**Initial setup (one-time):**

```bash
# 1. Push schema to database
npm run db:push

# 2. Create secure admin account
ADMIN_EMAIL=admin@your-domain.com \
ADMIN_PASSWORD=$(openssl rand -base64 32) \
npm run provision-admin

# 3. (Optional) Seed demo accounts for preview environments
npm run seed-demo
```

**Environment variables for Vercel/production:**
```
DATABASE_URL=postgresql://...
ADMIN_EMAIL=admin@your-domain.com
ADMIN_PASSWORD=<strong-unique-password>
DEMO_MODE=false  # Set to "true" only for internal demos
```

**Security notes:**
- Never use `Veritas@123` for admin accounts in hosted environments
- Generate strong passwords with `openssl rand -base64 32`
- Store `ADMIN_PASSWORD` in Vercel's encrypted environment variables
- Set `DEMO_MODE=false` for public deployments

---

## Demo accounts

The login page provides one-click access to fictional seeded personas when `DEMO_MODE=true`. Demo consumer accounts use a shared password for local development only:

| Persona | Email | Purpose |
| --- | --- | --- |
| Arjun | `arjun.2022@elitmus-demo.in` | High-trust Bengaluru user with an active Co-Op |
| Ananya | `ananya.2023@elitmus-demo.in` | Relocating product analyst |
| Rohan | `rohan.2021@elitmus-demo.in` | 58% reliability restriction edge case |

For admin access in hosted environments, use the credentials provisioned via `npm run provision-admin`.

Use the **Demo** menu in the navbar to switch personas, fast-forward a match for ghosting settlement, or reset the seeded demo data.

---

## Product flows

- **`/discover`** shows curated editorial dossiers, explainable compatibility dimensions, and dealbreaker warnings.
- **`/matches`** runs the three practical Co-Op scenarios before protected chat unlocks.
- **`/store`** demonstrates relocation passes, curated mixers, and capped non-withdrawable Trust Credit top-ups.
- **`/safety`** demonstrates PII masking, consent/data rights, Block & Report, and the report audit log.
- **`/evaluator`** is the founder walkthrough for acquisition, unit economics, safety, and live code edits.

---

## Architecture guide

The business rules are intentionally easy to change during a technical interview:

- [`src/config/businessRules.ts`](src/config/businessRules.ts) is the single source of truth for matching weights, deposit rules, cohort balancing, pricing, and safety thresholds.
- [`src/lib/matchingEngine.ts`](src/lib/matchingEngine.ts) is a pure, explainable compatibility and dealbreaker engine.
- [`src/lib/trustEngine.ts`](src/lib/trustEngine.ts) calculates deposit outcomes, reliability changes, minimum-effort closure, and ghosting settlement.
- [`src/lib/safetyFilter.ts`](src/lib/safetyFilter.ts) masks phone numbers, emails, UPI IDs, handles, and contact links before messages are stored.
- [`src/data/seedProfiles.ts`](src/data/seedProfiles.ts) contains the fictional scripted demo cohort.
- `src/server/` contains the authorised persistence and application workflows; `src/app/actions/` contains server actions.

The app is designed for serverless deployment: it does not depend on native SQLite or a writable server filesystem. PII filtering happens server-side, session cookies are httpOnly, and all member actions check ownership before mutating data.

---

## Attribution

This application builds upon the **Veritas** matchmaking platform originally developed as an assignment demo. The core business logic, matching engine, trust system, and database schema are inherited from that foundation. Beyond the Swipe extends and independently develops this work with:

- Complete brand identity redesign
- Premium UI/UX transformation
- Enhanced user experience across all routes
- Additional features and refinements

**eLitmus verification, payments, and mixers remain simulated.** All seed profiles are fictional. This is a demonstration application.
