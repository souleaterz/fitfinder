# Deploying FitFinder (Vercel + Neon Postgres)

FitFinder writes to its database (admin edits, and comparisons are generated and
saved on first view), so it needs a real Postgres database — SQLite can't be
used on Vercel's serverless filesystem.

This guide uses **Neon** (free serverless Postgres) + **Vercel** (free Next.js
hosting). Roughly 15 minutes.

## 0. Accounts
- **GitHub** — to store the code
- **Vercel** — https://vercel.com (sign in with GitHub)
- **Neon** — https://neon.tech (free tier)

## 1. Create the database (Neon)
1. Create a Neon project — pick a region near your users (e.g. EU/London).
2. Open **Connection Details** and copy **two** strings:
   - **Pooled** connection string — the host contains `-pooler` → this is `DATABASE_URL`.
   - **Direct** connection string — no `-pooler` → this is `DIRECT_URL`.
   Make sure both end with `?sslmode=require`.

## 2. Create tables + seed data (run once, locally)
Put the two strings in your local `.env`:

```
DATABASE_URL="<neon pooled string>"
DIRECT_URL="<neon direct string>"
```

Then:

```bash
npm install
npm run db:push     # creates the tables on Neon
npm run db:seed     # loads the 12 starter brands + comparisons
```

> From now on your local `npm run dev` also uses Neon. The old SQLite
> `prisma/dev.db` file is no longer used.

## 3. Push the code to GitHub
A git repo with an initial commit already exists. Create an **empty** GitHub
repo, then:

```bash
git remote add origin https://github.com/<your-username>/fitfinder.git
git branch -M main
git push -u origin main
```

Your `.env` (with the API key and admin token) is gitignored — it will **not** be
pushed.

## 4. Deploy on Vercel
1. Vercel → **Add New… → Project** → import your GitHub repo.
2. Framework preset: **Next.js** (auto-detected). Leave the build settings as-is —
   the `build` script runs `prisma generate && next build`.
3. Add **Environment Variables** (apply to Production and Preview):

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | Neon **pooled** string |
   | `DIRECT_URL` | Neon **direct** string |
   | `ANTHROPIC_API_KEY` | your `sk-ant-…` key |
   | `AI_MODEL` | `claude-haiku-4-5` (optional; Haiku is the default) |
   | `ADMIN_TOKEN` | a long random string (your admin password) |
   | `NEXT_PUBLIC_SITE_URL` | your site URL (set/confirm after first deploy) |
   | `NEXT_PUBLIC_ADSENSE_CLIENT` | your AdSense id (leave blank until approved) |

4. Click **Deploy**.

## 5. Set the real site URL
After the first deploy you get a `*.vercel.app` URL (or add a custom domain under
Vercel → Settings → Domains). Set `NEXT_PUBLIC_SITE_URL` to that URL and
**redeploy**, so canonical links, the sitemap and Open Graph tags are correct.

## After it's live
- **Admin:** visit `/admin` and enter your `ADMIN_TOKEN`.
- **Content:** add brands with the structured form; use the coverage matrix to
  generate any missing comparisons.
- **AdSense:** once approved, set `NEXT_PUBLIC_ADSENSE_CLIENT` and replace the
  placeholder slot names in the `<AdSlot ... />` usages with your real ad-unit IDs.
- **Submit your sitemap** to Google Search Console: `https://your-domain/sitemap.xml`.
- **Schema changes later:** edit `prisma/schema.prisma`, then run
  `npx prisma migrate dev` locally and `npx prisma migrate deploy` against Neon
  (or `npm run db:push` for quick prototyping changes).

## Notes
- No database connection is needed at build time — pages are server-rendered on
  demand, so the Vercel build won't fail if the DB is briefly unavailable.
- Keep secrets only in Vercel's env vars and your local `.env`; never commit them.
- If a build ever fails on Prisma during `npm install`, it's usually a stray local
  `next dev` process locking files — only relevant locally, not on Vercel.
