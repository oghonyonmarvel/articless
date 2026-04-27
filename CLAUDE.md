# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands run from the repo root via Turborepo unless noted.

```bash
# Development (runs both apps concurrently)
npm run dev          # web → :3000, admin → :3001

# Run a single app
cd apps/web && npm run dev
cd apps/admin && npm run dev

# Build
npm run build

# Lint
npm run lint

# Database
npm run db:push      # Push schema changes to DB (no migration file)
npm run db:migrate   # Create and apply a named migration
npm run db:studio    # Open Prisma Studio GUI
cd packages/db && npx prisma db seed   # Seed initial data

# After editing prisma/schema.prisma — must run from packages/db
cd packages/db && npx prisma generate
```

There are no tests yet.

## First-time setup gotchas

- `npm install` must be run from the repo root (workspace hoisting). Running it inside an individual app will fail on `@articless/*` workspace dependencies.
- After `npm install`, run `cd packages/db && npx prisma generate` before starting the dev server.
- The `.prisma/client` engine binary is in `packages/db/node_modules/.prisma/client/`. Both apps resolve it via symlinks. If missing after a fresh install:
  ```bash
  mkdir -p apps/web/node_modules/.prisma apps/admin/node_modules/.prisma
  ln -sf $(pwd)/packages/db/node_modules/.prisma/client apps/web/node_modules/.prisma/client
  ln -sf $(pwd)/packages/db/node_modules/.prisma/client apps/admin/node_modules/.prisma/client
  ```
- Environment: copy `.env.example` → `.env` at repo root. Both apps share it via `turbo.json` `globalDependencies`. Required vars: `DATABASE_URL`, `DIRECT_URL` (Supabase — two separate URLs for pooled vs direct connections), `NEXTAUTH_SECRET`, `NEXTAUTH_URL` (must be the admin app URL, e.g. `http://localhost:3001`), `CLOUDINARY_*`.
- The admin app will show a "Server error" on every request until `NEXTAUTH_SECRET` is set. This is expected with no `.env`.

## Architecture

### Monorepo layout

```
apps/web       → Public reader site (Next.js 14, SSG/ISR)
apps/admin     → Admin CMS (Next.js 14, SSR, auth-gated)
packages/db    → Prisma client + schema (shared by both apps)
packages/types → Shared TypeScript interfaces (ArticleCard, ArticleFull, Tag, SiteSettings, etc.)
```

Both apps import `@articless/db` (Prisma singleton) and `@articless/types` directly via npm workspaces — no HTTP API between them.

### Data flow — public app

All data fetching in `apps/web` is server-side. `src/lib/api.ts` contains every query function. Pages call these directly; there are no client-side fetches on the public site.

**Current state: `api.ts` returns static dummy data** — Prisma is not wired up yet. To connect real data, import `prisma` from `@articless/db` and use `toArticleCard` / `toArticleFull` serializers to strip `Date` → ISO string and flatten the `ArticleTag` join table.

**UI-reset in progress:** the old public UI (article list, article detail, about page, `RichTextContent` renderer) has been removed. `apps/web/src/app/` currently contains only `layout.tsx`, `globals.css`, and a single `page.tsx` — a **client component** that orchestrates a `splash → home` transition via `AnimatePresence`. `api.ts` and `@articless/types` serializers are kept intact for the rebuild; do not delete them.

### Data flow — admin app

The admin uses Next.js Route Handlers as a thin BFF:

```
/api/articles          POST (create)
/api/articles/[id]     PATCH (update), DELETE
/api/tags              POST
/api/tags/[id]         PATCH, DELETE
/api/settings          PATCH
/api/upload            POST → Cloudinary
/api/auth/[...nextauth] NextAuth handler
```

All admin API routes check session via `getServerSession(authOptions)` before touching the DB. `authOptions` lives in `src/lib/auth.ts`. Auth uses NextAuth `CredentialsProvider` backed by bcrypt against the `AdminUser` table. Route protection for `/dashboard/*` is handled entirely at the middleware level (`src/middleware.ts`).

### DB schema summary

- `Article` — has one `Category` (required) and many `Tag`s via `ArticleTag` join table. `content` is TipTap JSON. `status` is `DRAFT | PUBLISHED`.
- `Category` vs `Tag` — an article belongs to exactly one category, but can have many tags. Both have `name` + `slug`.
- `SiteSettings` — singleton row (`id: "singleton"`), always upserted. Holds tagline, aboutText, socialLinks JSON.
- `AdminUser` — stores bcrypt-hashed password. Only one admin user is expected.

### Content model

`readTime` is auto-calculated on save via `calculateReadTime()` in `src/lib/utils.ts` (word count ÷ 200 wpm). `slug` is auto-generated from `title` via `slugify()` unless the user manually edits it (tracked by `slugManual` state in `ArticleEditor`). Article `content` is stored as TipTap JSON. The public-app renderer for it (`RichTextContent`) was a hand-rolled recursive renderer — it has been removed during the UI reset and will need to be rebuilt before article detail pages come back online.

### Design tokens

CSS variables declared in `apps/web/src/app/globals.css`, mapped to Tailwind in `tailwind.config.ts`. Always use the Tailwind aliases — never raw hex:

| Token | Value | Tailwind class |
|---|---|---|
| `--color-ink` | `#1a1a1a` | `text-ink` |
| `--color-ink-subtle` | `#3d3d3d` | `text-ink-subtle` |
| `--color-ink-muted` | `#888078` | `text-ink-muted` |
| `--color-surface` | `#faf9f7` | `bg-surface` |
| `--color-surface-raised` | `#f2f0ec` | `bg-surface-raised` |
| `--color-accent` | `#c05830` (terracotta) | `text-accent` / `bg-accent` |
| `--color-border` | `#e5e2dc` | `border-border` |

Fonts are loaded via `next/font/google` in `apps/web/src/app/layout.tsx`:
- `--font-display` → Cormorant Garamond (headings, italic weight used for large display text)
- `--font-body` → DM Sans (body text, labels, UI)
- `--font-handwritten` → Caveat Bold (splash wordmark and handwritten brand marks in the new UI)

Max widths: `max-w-prose` (68ch) for article body, `max-w-layout` (1200px) for page containers.

### Animation conventions

All animations use Framer Motion and follow Emil Kowalski's design-engineering principles (see the `emil-design-engineering` skill). The storyboard pattern is used for multi-stage entrance sequences:

- Timing constants (entrance delays, stagger, duration) live as named `const`s at the top of the file — no magic numbers in JSX.
- Prefer Framer Motion `variants` + `staggerChildren` / `delayChildren` over manual `setTimeout` stage gates when children share a parent (the splash and home screens both use this). Only fall back to a `stage` integer driven by `setTimeout` when variant propagation can't express the sequence.
- `filter: blur()` alongside a small `y` offset is the standard entry effect — words and cards come into focus rather than sliding.
- Standard easings: **ease-out-quart** `[0.165, 0.84, 0.44, 1]` for container/stack entrances, **ease-out-quint** `[0.22, 1, 0.36, 1]` for per-letter reveals and hover micro-interactions. Reuse these across paired elements so handoffs feel like one motion.
- Every animated surface calls `useReducedMotion()` and short-circuits to `initial={false}` / no exit when the user opts out. `prefers-reduced-motion` is **not** handled globally — each component opts in.
- Springs use `{ type: "spring", visualDuration, bounce }` (Framer Motion v11+).
- Multi-screen transitions (e.g. splash → home) use an **always-mounted underlay + fade-away overlay** pattern, not `AnimatePresence mode="wait"`. The destination screen renders from page mount and stays hidden via a `play` prop (e.g. `<HomePage play={stage === "home"} />`); the splash sits on top in a separate `<AnimatePresence>` and fades its opacity on exit. This avoids the 1–2-frame white flash that `mode="wait"` produces during unmount → remount, while still letting the destination's entrance animation play in response to the stage change.

### `transition-editorial` — known quirk

`transition-editorial` is used sitewide as a convenience class (e.g. on nav links, cards, footers) but it is **not** a native Tailwind utility — `transitionTimingFunction.editorial` in `tailwind.config.ts` generates `ease-editorial`, not `transition-editorial`. Without a definition, the class silently does nothing.

To make it work properly, add this to `globals.css`:

```css
@layer utilities {
  .transition-editorial {
    transition-property: color, background-color, border-color, opacity, transform;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 200ms;
  }
}
```

### Rendering strategy

| Route | Strategy |
|---|---|
| `/` (public) | currently a client component (splash → home transition, no `revalidate`); will return to ISR 60s once data is wired |
| All `/dashboard/*` (admin) | SSR (no `revalidate`) |

Planned public routes — `/articles`, `/articles/[slug]`, `/about` — were removed during the UI reset. Their prior targets were ISR 60s, SSG+ISR 1h (`dynamicParams = true`), and SSG respectively; re-apply those when the routes come back.
