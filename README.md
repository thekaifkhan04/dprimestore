# D PRIME — Full-Stack E-Commerce Brand Platform

Minimalist, database-connected brand platform and product showcase for **D PRIME**, built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Motion (`motion/react`)**, **PostgreSQL**, **Drizzle ORM**, **Zod**, and **Cloudinary** (with automatic local `/public/uploads` fallback).

Purchases happen directly via validated per-product **Flipkart** redirection (opening in a new browser tab) without internal checkouts or fake carts.

---

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript (`strict`), Tailwind CSS v4, Motion (`motion/react`), Lucide Icons
- **Backend & ORM**: Next.js Route Handlers, Node.js runtime, PostgreSQL 16, Drizzle ORM + `drizzle-kit`
- **Security**: `bcryptjs` password hashing, `jose` signed `httpOnly` JWT sessions, Next.js `proxy.ts` route protection, Zod validation, sliding-window login rate limiting, magic-byte upload validation
- **Media Storage**: Cloudinary (when configured) or local `public/uploads` fallback

---

## Local Development Setup

### 1. Install dependencies
```powershell
pnpm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and update secrets before production use:
```powershell
Copy-Item .env.example .env
```

Required variables:
- `DATABASE_URL` — PostgreSQL connection string
- `AUTH_SECRET` — Strong random string (at least 16+ characters; 32+ recommended)
- `NEXT_PUBLIC_SITE_URL` — Canonical URL (`http://localhost:3000` locally)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Optional in dev; if omitted, uploads store cleanly under `public/uploads/`

### 3. Start PostgreSQL & run Drizzle migrations + seed
Ensure Docker Desktop is running, then:
```powershell
docker compose up -d
pnpm db:migrate
pnpm db:seed
```

This creates all 7 tables (`admins`, `categories`, `products`, `featured_cards`, `articles`, `site_settings`, `contact_messages`) and seeds:
- Category: **Home & Kitchen / Water Accessories**
- Product: **D PRIME Automatic Wireless Water Dispenser Pump** (`slug: automatic-water-dispenser-pump`) with verified technical specs and placeholder Flipkart URL
- 3 Featured Homepage Cards & 3 Journal Articles
- Initial `SiteSettings` & default admin user (`ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`)

### 4. Create or reset an Admin account
```powershell
pnpm admin:create admin@dprime.in "YourStrongPassword123!" "D PRIME Owner"
```

### 5. Run the development server
```powershell
pnpm dev
```
- Public Storefront: [http://localhost:3000](http://localhost:3000)
- Admin Dashboard: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

---

## Production Build & Verification

```powershell
pnpm typecheck
pnpm lint
pnpm build
pnpm start
```

> **Note on Windows builds**: `package.json` configures `next build --webpack` to avoid Windows/OneDrive Turbopack junction-point permission restrictions while keeping Turbopack available for `next dev`.

---

## Key Routes

### Public Storefront
- `/` — Hero showcase, Brand statement, Why Choose D PRIME strip, 3 swipeable featured cards, Exploded engineering cutaway, Lifestyle showcase, Featured product spotlight, About preview, Monumental footer
- `/shop` — Dynamic product catalogue with category filtering and search
- `/products/[slug]` — Interactive gallery with hover & lightbox zoom, verified specs table, FAQ accordion, and validated Flipkart redirect
- `/articles` & `/articles/[slug]` — Product guides and brand updates
- `/about`, `/contact`, `/privacy-policy`, `/terms`
- `/sitemap.xml`, `/robots.txt`, `/api/health`

### Admin Dashboard (`/admin`)
- `/admin/login` — Rate-limited admin authentication
- `/admin` — Overview metrics and quick actions
- `/admin/products` — Product CRUD, multi-image gallery upload/reorder, specifications & FAQs builder, Flipkart URL validation
- `/admin/categories` — Category management
- `/admin/homepage` — Hero content and 3 swipeable featured cards editor
- `/admin/articles` — Article management
- `/admin/messages` — Customer contact inquiries
- `/admin/settings` — Custom logo upload, brand story, contact info, social links, footer text

---

## Deployment Checklist (Vercel + Managed PostgreSQL)

1. **Provision Managed PostgreSQL** (e.g., Neon, Supabase, or RDS) and copy the pooled connection string as `DATABASE_URL`.
2. **Run database migrations & seed** against the production database:
   ```powershell
   $env:DATABASE_URL="postgresql://..."
   pnpm db:migrate
   pnpm db:seed
   pnpm admin:create admin@dprimestore.in "<strong-password>" "D PRIME Owner"
   ```
3. **Configure Vercel Environment Variables**:
   - `DATABASE_URL` — Managed PostgreSQL connection string
   - `AUTH_SECRET` — Unique 32+ character random secret (e.g., `openssl rand -hex 32`)
   - `NEXT_PUBLIC_SITE_URL` — `https://dprimestore.in`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Required on Vercel for persistent admin image uploads (serverless filesystems are read-only)
4. **Attach Custom Domain (`dprimestore.in`)** in Vercel Project Settings → Domains:
   - Add `dprimestore.in` as the primary domain and `www.dprimestore.in` redirecting to `dprimestore.in`, then configure the DNS `A` / `CNAME` records shown by Vercel.
5. **Verify Post-Deploy**:
   - `https://dprimestore.in/api/health` returns `{"ok":true,"database":"connected"}`
   - `https://dprimestore.in/sitemap.xml` and `https://dprimestore.in/robots.txt` reference `https://dprimestore.in`
   - Sign in at `https://dprimestore.in/admin/login` and verify image uploads + Site Settings (including contact email)
