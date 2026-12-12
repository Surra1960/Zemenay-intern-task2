# Vercel Production Deployment Guide & Checklist

## 1. Hosted Database Choice (Neon PostgreSQL)
This project uses **Neon Serverless Postgres** (`@neondatabase/serverless`) over HTTPS, available directly from the **Vercel Marketplace** (`Storage -> Marketplace -> Neon`).

- Why Neon:
  - Native Vercel integration (automatically injects `DATABASE_URL` and `DATABASE_URL_UNPOOLED` / `POSTGRES_URL`).
  - Stateless HTTP driver (`@neondatabase/serverless`) avoids connection exhaustion across concurrent Vercel Serverless Function cold starts.
  - Supports PostgreSQL transactional identity sequences (`visitors.number`), atomic `ON CONFLICT` upserts (`path_stats`, `rate_limits`), and parameterized `$1, $2` queries.

Schema file: [`server/migrations/001_init.sql`](server/migrations/001_init.sql)  
Migration CLI: [`server/migrate.js`](server/migrate.js) (`npm run db:migrate`)

## 2. Environment Variables Required in Vercel
Configure these in **Vercel Project Settings → Environment Variables** (for Production and Preview):

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon **pooled** Postgres connection string (`...-pooler...sslmode=require`). Also reads `POSTGRES_URL` if injected by Vercel Marketplace. |
| `DATABASE_URL_UNPOOLED` | Recommended | Neon **direct** Postgres connection string (without `-pooler`) used by `npm run db:migrate`. |
| `PASS_HMAC_SECRET` | Yes | Random secret >= 16 chars (recommended 64-char hex) used to sign & verify visitor pass URLs (`k` parameter) and pass IDs. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. |
| `PUBLIC_SITE_URL` | Recommended | Canonical production URL (e.g. `https://your-project.vercel.app`) used when constructing shareable `/pass/...` links. |
| `ALLOWED_ORIGINS` | Optional | Comma-separated extra allowed origins. Current Vercel deployment hosts (`VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_PROJECT_PRODUCTION_URL`) are allowed automatically. |
| `CURRENT_CITY` | Optional | City returned by `/api/where` (defaults to `The Hague`). |
| `CURRENT_COUNTRY` | Optional | Country code returned by `/api/where` (defaults to `NL`). |

Never expose `DATABASE_URL` or `PASS_HMAC_SECRET` with a `VITE_` prefix. All frontend requests use relative same-origin `/api/*` paths.

## 3. Vercel Build & Routing Configuration (`vercel.json`)
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **API Functions**:
  - `api/ask.js`: Web Standard `POST` / `OPTIONS` streaming endpoint (`/api/ask`).
  - `api/index.js`: Web Standard `GET` / `POST` / `OPTIONS` router handling `/api/health`, `/api/stats`, `/api/views`, `/api/hearts`, `/api/where`, `/api/visitor`, `/api/role`, `/api/pass-link`, `/api/pass/update`, and `/api/pass/:number`.
- **SPA Fallback**: All non-`/api/*` routes rewrite to `/index.html` while preserving client-side routing (`/about`, `/play`, `/notes`, `/notes/:slug`, `/work/:slug`, `/pass/:id`, and the interactive 404 globe).

## 4. Deployment Checklist
1. Push repository changes to GitHub (when ready).
2. Import the repository into Vercel (Root Directory: `Andreas Vision Clone` if repo root is parent folder).
3. Add **Neon** from the Vercel Marketplace and connect it to the project (auto-provisions `DATABASE_URL` / `POSTGRES_URL`).
4. Set `PASS_HMAC_SECRET` (generated 32-byte hex string) and `PUBLIC_SITE_URL` in Vercel Environment Variables.
5. Run schema migration against your Neon database once (or let cold start auto-run `ensureSchema()`):
   ```bash
   npx vercel env pull .env.local
   npm run db:migrate
   ```
6. Trigger a **Preview Deployment** first, verify `/api/health` returns `200 { "ok": true, "database": "configured", "signing": "configured" }`, test creating/customizing/sharing a pass, test `/pass/:number?...` valid & tampered URLs, `/api/ask` streaming, and mobile `390x844` layout.
7. Promote to **Production** and share the live URL.
