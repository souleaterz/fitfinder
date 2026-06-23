# FitFinder

A UK-wide fitness comparison website. FitFinder helps people compare **gym
memberships**, **meal prep services** and **fitness apps** side by side — clear
tables, honest pros and cons, and plain-English summaries.

AI is used **behind the scenes** to generate and refresh comparison content. It
is never marketed as an "AI report", and there are no gimmicky CTAs — the site
reads like a reference, not a funnel.

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **Data:** Prisma — **SQLite** out of the box for zero-setup local dev;
  **PostgreSQL** is the documented production target (see "Switching to
  PostgreSQL" below)
- **AI:** Anthropic Claude (`claude-opus-4-8` by default), via the official SDK

---

## Quick start

```bash
# 1. Install dependencies (also generates the Prisma client)
npm install

# 2. Configure environment
cp .env.example .env
#   - DATABASE_URL is preset to a local SQLite file (no setup needed)
#   - (optional) set ANTHROPIC_API_KEY to enable AI comparisons
#   - set ADMIN_TOKEN to a long random string to use the admin tools

# 3. Create the database schema (creates prisma/dev.db)
npm run db:push        # or: npm run db:migrate

# 4. Seed brands + a few starter comparisons (works offline, no API key needed)
npm run db:seed

# 5. Run it
npm run dev            # http://localhost:3000
```

> Without `ANTHROPIC_API_KEY`, the app still works end to end — comparisons are
> built by the deterministic, data-only fallback engine. Add the key to switch
> generation over to Claude.

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | Next.js ESLint |
| `npm run db:push` | Push the Prisma schema to the DB (no migration history) |
| `npm run db:migrate` | Create + apply a dev migration |
| `npm run db:seed` | Seed brands and starter comparisons |
| `npm run db:studio` | Open Prisma Studio |

---

## Project structure

```
prisma/
  schema.prisma              # Brand + Comparison models, BrandType enum
  seed.ts                    # 4 gyms, 4 meal prep, 4 apps + starter comparisons

src/
  app/
    layout.tsx               # Root layout, header/footer, base metadata
    page.tsx                 # Homepage
    globals.css              # Tailwind + a few shared component classes
    gyms/ meal-prep/ apps/   # Category pages (thin wrappers over CategoryView)
    compare/[slug]/page.tsx  # The comparison page (SSR, canonical, JSON-LD)
    blog/                    # Guides index + post pages (static content)
    admin/                   # Admin UI (auth-gated): dashboard + brand editor
    sitemap.ts  robots.ts    # SEO plumbing
    not-found.tsx
    api/
      brands/                # GET /api/brands, GET /api/brands/[slug]
      comparisons/           # GET /api/comparisons/[slug], POST .../generate
      admin/                 # brand CRUD + login/logout (token-protected)

  components/                # Presentational + a few client components
    Header, Footer, Hero, Container, CategoryNav, CategoryView
    BrandCard, BrandLogo, ComparisonCard, ComparisonTable, ProsCons
    admin/                   # AdminLogin, BrandForm, GenerateComparisonForm, ...

  lib/
    prisma.ts                # Shared PrismaClient
    types.ts                 # Domain types for the JSON columns + labels
    brand.ts                 # BrandView + toBrandView (parses JSON columns)
    data.ts                  # All database reads used by pages/API
    utils.ts                 # Pricing/slug formatting helpers
    seo.ts                   # Metadata builder, canonical URLs
    validation.ts            # Zod schemas for untrusted input
    admin.ts                 # Token auth helpers
    ai/                      # The AI comparison engine (see below)
      client.ts  prompt.ts  types.ts  generateComparison.ts
    comparison/
      fallback.ts            # Deterministic, data-only comparison builder
      service.ts             # Resolve slugs, generate (AI→fallback), persist

  data/
    blog.ts                  # Static guide content
```

---

## Data model

One generic `Brand` model is reused for all three categories. The
comparison-relevant data lives in **JSON columns** so new categories can be
added without migrations. The shapes are typed in `src/lib/types.ts` and
validated with Zod (`src/lib/validation.ts`) before anything is written.

- **Brand** — `name`, `type` (`gym | meal_prep | app`), `slug`, `websiteUrl`,
  `logoUrl`, `description`, `pricingInfo` (JSON), `features` (JSON),
  `coverage` (JSON), `metrics` (JSON, optional), `affiliateLink`.
- **Comparison** — `brandAId`, `brandBId`, `type`, `slug`, `title`, `summary`,
  `verdict`, `prosA/consA/prosB/consB` (JSON), `comparisonTable` (JSON),
  `source` (`ai | fallback`), `lastGeneratedAt`.

**Canonical pairs.** A comparison is between an *unordered* pair, but URLs are
ordered. The canonical order is the two brand slugs sorted alphabetically, so
there is exactly one stored row and one canonical URL (`/compare/{a}-vs-{b}`)
per pair. Requests in the other order 301-redirect to the canonical URL.

### Switching to PostgreSQL (production)

Local dev uses SQLite, which has no native JSON or enum types — so the JSON
columns are stored as serialised strings (marshalled in `src/lib/brand.ts` and
`src/lib/data.ts`) and `type` is a validated `String`. To move to Postgres:

1. In `prisma/schema.prisma`, set `datasource db { provider = "postgresql" }`.
2. Point `DATABASE_URL` at your Postgres connection string.
3. (Optional) promote the JSON-string columns to `Json` and `type` back to an
   enum for stricter typing — the marshalling helpers are the only code to touch.
4. `npm run db:push && npm run db:seed`.

---

## The AI comparison engine

Located in `src/lib/ai/`. The public entry point is:

```ts
generateComparison(brandA: BrandView, brandB: BrandView, type): Promise<ComparisonContent>
```

How it works:

1. **Prompt** (`prompt.ts`) — a neutral, non-salesy system prompt plus a compact
   serialisation of both brands' structured data. The model is told to use only
   the supplied data, write UK English, and avoid hype.
2. **Structured output** (`types.ts` + `generateComparison.ts`) — rather than
   free-form text, the model is forced to call a `save_comparison` tool whose
   input schema is the comparison shape. This guarantees well-formed JSON, which
   is then validated with Zod before it's trusted.
3. **Model** — defaults to `claude-opus-4-8`; override with the `AI_MODEL` env
   var.
4. **Fallbacks** (`comparison/service.ts`) — if `ANTHROPIC_API_KEY` is missing,
   or the AI call errors, or the safety system declines the request, the service
   falls back to `buildFallbackComparison` (a deterministic comparison derived
   straight from the data) and stores it with `source: "fallback"`. A page is
   never broken by an AI hiccup.

### Example prompt (abridged)

System:

```
You are the editorial engine behind FitFinder, a UK comparison website...
- Be neutral and even-handed... No hype, no marketing language...
- Base every claim on the supplied data. Do not invent prices or features...
- Use British English and pounds sterling (£)...
Always respond by calling the save_comparison tool...
```

User:

```
Write a comparison of these two UK gym options for FitFinder.
"PureGym" is brand A, "JD Gyms" is brand B...

### Brand A: PureGym
Description: The UK's largest gym chain...
Pricing: currency GBP; from 21.99 per month; plans: Core (GBP 21.99 per month...
Features: 24/7 access: yes; Free weights: yes; Classes included: yes...
Coverage: Nationwide UK coverage; 400 locations...

### Brand B: JD Gyms
...
```

### Example JSON output

```json
{
  "title": "PureGym vs JD Gyms",
  "summary": "PureGym and JD Gyms are both low-cost, contract-free UK gym chains. PureGym has far more locations nationwide, while JD Gyms often has a slightly lower headline price. Which wins comes down to what's near you and whether multi-gym access matters.",
  "verdict": "Choose JD Gyms if a lower monthly price is the priority and there's one nearby. PureGym is the safer pick for coverage and consistency across the country.",
  "prosA": ["Largest UK network by far", "Free classes at most sites", "Rolling monthly, no contract"],
  "consA": ["Slightly higher entry price than some rivals", "Busy at peak times in popular sites"],
  "prosB": ["Often the lowest headline price", "Large free-weight areas", "Rolling monthly, no contract"],
  "consB": ["Many fewer locations", "24/7 access varies by site"],
  "comparisonTable": [
    { "feature": "Starting price", "brandA": "From £21.99 per month", "brandB": "From £19.99 per month", "category": "pricing" },
    { "feature": "UK coverage", "brandA": "400+ locations", "brandB": "90+ locations", "category": "coverage" },
    { "feature": "24/7 access", "brandA": "Yes", "brandB": "Most locations", "category": "features" }
  ]
}
```

---

## API reference

Public:

| Method & path | Description |
| --- | --- |
| `GET /api/brands?type=` | List brands (optionally filter by category) |
| `GET /api/brands/{slug}` | A single brand |
| `GET /api/comparisons/{slug}` | A comparison (generated on first request); returns the canonical slug |

Admin (require the token via `x-admin-token` header **or** the `admin_token`
cookie set by the login form):

| Method & path | Description |
| --- | --- |
| `POST /api/comparisons/generate` | Body `{ brandASlug, brandBSlug, type? }` — (re)generate + store |
| `POST /api/admin/brands` | Create a brand |
| `PUT /api/admin/brands/{id}` | Update a brand |
| `DELETE /api/admin/brands/{id}` | Delete a brand (and its comparisons) |
| `POST /api/admin/login` / `logout` | Manage the admin session cookie |

Example (regenerate a comparison with the AI engine):

```bash
curl -X POST http://localhost:3000/api/comparisons/generate \
  -H "Content-Type: application/json" \
  -H "x-admin-token: $ADMIN_TOKEN" \
  -d '{"brandASlug":"puregym","brandBSlug":"jd-gyms"}'
```

---

## Admin

Visit `/admin`. If `ADMIN_TOKEN` is set you'll get a token prompt; enter it to
unlock the tools:

- **Brands** — add, edit and delete via a fully structured form: add/remove
  pricing plans, tick features (the standard per-category labels are pre-filled
  so brands line up), and enter coverage/metrics with plain inputs. The headline
  "from" price and free-tier flag are derived from the plans automatically.
- **Comparison coverage** — per category, see exactly which brand pairs still
  need a comparison, and generate them one-by-one or all at once. Generation
  uses the cheap Haiku engine (well under 1p each).
- **Generate or refresh a comparison** — pick any two brands in the same
  category to (re)build their comparison (handy after editing a brand). Uses
  Claude when configured, otherwise the data-only fallback; the public page is
  revalidated automatically.
- **Affiliate-link status** — each brand row shows a green ✓ (link set and
  reachable) or red ✗ (missing or unreachable) so you can spot gaps at a glance.
- **AI description draft** — the brand form has an "✨ AI draft" button that
  writes a neutral description from the details you've entered (cheap Haiku
  call, no web access).

The admin area and `/api` are excluded from `robots.txt`.

---

## SEO & performance

- Comparison and category pages are **server-rendered**.
- Descriptive `<title>`/meta descriptions, canonical URLs, Open Graph and
  Twitter tags (`src/lib/seo.ts`); comparison pages add `BreadcrumbList`
  JSON-LD.
- **XML sitemap** (`/sitemap.xml`) includes the homepage, category pages, every
  guide and every comparison; **robots** at `/robots.txt`.
- Minimal client JS on content pages (the comparison page ships no interactive
  client components); system font stack means zero web-font requests; logos use
  `next/image` with a monogram fallback.

---

## Notes & next steps

- **Seed data is illustrative.** Prices, locations and features are based on
  publicly advertised information and should be verified before production use.
- **Auth is intentionally minimal** (a single shared token). Swap in real auth
  (NextAuth, Clerk, …) before exposing the admin tools widely.
- **Monetisation hooks** are in place: `affiliateLink` per brand (outbound links
  marked `rel="nofollow sponsored"`), and AdSense-ready `<AdSlot>` placements on
  the home, category, comparison and blog pages. Set `NEXT_PUBLIC_ADSENSE_CLIENT`
  to your AdSense publisher id to switch the placeholders to live ad units (the
  AdSense script then loads automatically, and you replace each slot's
  placeholder name with a real ad-unit id); leave it blank and the slots show
  only as dev-only placeholders.
- Remaining `npm audit` items are in dev-only tooling (ESLint 8, etc.).
