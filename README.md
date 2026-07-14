# Kocc

Kocc is a mobile-first, installable SolidJS PWA foundation built for native-feeling interaction, offline startup, and minimal runtime overhead.

## UI foundation

The UI layer is deliberately product-neutral: it ships no pages, auth, Supabase integration, or business logic. `App` is only a persistent five-tab shell; each tab host stays mounted so future screens retain their local state, draft text, and scroll position.

### Theme

`src/styles/tokens.css` is the single source of truth for the dark-first visual system. It defines the Kocc palette (`#F5A800` primary, `#09090B` background, `#111113` surface, `#171719` cards), semantic text/status colors, opacity levels, Inter Variable typography, tabular-number-ready numeric styling, spacing, radius, shadows, motion durations/easing, z-index layers, safe-area insets, and responsive breakpoints. System light mode is automatically respected.

Semantic type sizes: Display, H1, H2, H3, Body, Small, and Caption. Use `font-variant-numeric: tabular-nums` on counters and live numerical UI.

### Components and layout

`src/shared/ui/components.tsx` provides Button, IconButton, Card, Avatar, Input, Textarea, Toast, Badge, Chip, ProgressBar, Skeleton, Dialog/Modal, BottomSheet, LoadingSpinner, EmptyState, FloatingActionButton, ContextMenu, Dropdown, Switch, and SegmentedControl. `src/shared/ui/layout.tsx` adds SafeArea, Container, Stack, Inline, Spacer, Screen, Section, and GlassCard.

All interactive controls target at least 44px, include focus-visible styling, disabled/loading states where applicable, and semantic ARIA roles. Overlays support Escape or backdrop dismissal. The bottom navigation uses tree-shakeable `lucide-solid` icons.

### Motion

Motion tokens live in `src/animation/motion.ts`. Shared CSS animations and native Web Animations helpers only animate transform and opacity. `prefers-reduced-motion` universally disables nonessential animation. Motion One remains available for future shared-element transitions, where native primitives are insufficient.

## Architecture

```
src/
  app/          application shell and persistent tab host
  animation/    opt-in compositor-only Motion One helpers
  features/     independently owned product domains
  shared/       reusable UI primitives and hooks
  services/     remote clients (Supabase)
  sync/         IndexedDB outbox and synchronization boundary
  realtime/     centralized subscriptions; components never subscribe directly
  lib/          environment validation and framework-neutral utilities
  styles/       global reset and design tokens
```

The five tab roots stay mounted and are only visually hidden, preserving drafts, local state, and scroll position. Future non-tab screens should be lazy route imports.

## Technology decisions

- **SolidJS + Vite + strict TypeScript** — fine-grained updates, quick startup, small output.
- **CSS Modules** — no styling runtime; predictable, scoped production CSS.
- **TanStack Query (Solid)** — server cache and optimistic-update boundary.
- **Supabase / PostgreSQL / Realtime** — backend transport isolated behind `services` and `realtime`.
- **Dexie** — IndexedDB mutation outbox. Product writes should enqueue, update UI optimistically, then flush when online.
- **vite-plugin-pwa** — standalone manifest, precached shell, offline launch, and NetworkFirst Supabase REST cache.

UI transitions use opacity and transforms only; layout properties are never animated.

## Development

```bash
npm install
Copy-Item .env.example .env
npm run dev
npm run lint
npm test
npm run build
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` before connecting a feature. They are intentionally optional while the shell is built.

## Auth and onboarding

The completed auth flow supports email/password, magic links, and environment-gated Google/Apple OAuth. It restores sessions automatically, uses centralized guards, and persists incomplete onboarding form data in IndexedDB. The onboarding route sequence is age confirmation, profile, group creation/invite redemption, then notification preference.

Required environment values are documented in `.env.example`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_APP_URL`, `VITE_GOOGLE_AUTH_ENABLED`, `VITE_APPLE_AUTH_ENABLED`, and `VITE_ENABLE_AUTH_MOCKS`. Keep OAuth buttons disabled until their Supabase providers and callback URLs are configured.

Apply `supabase/migrations/202607140001_auth_onboarding.sql` using the Supabase CLI (`supabase db push`). It creates the database schema, strict RLS policies, secure group-join RPC, username checker, updated-at triggers, and avatars bucket policies. Read [AUTH_AND_ONBOARDING.md](docs/AUTH_AND_ONBOARDING.md) before deploying.

## Production and deployment

`npm run build` generates the installable PWA in `dist/`. Deploy that folder to an HTTPS static host. The PWA service worker precaches application assets and updates automatically. Add binary `192x192` and `512x512` PNG app icons before store-style distribution.

## Feature workflow

Create domains under `src/features/<domain>`, owning their `api`, `components`, `hooks`, `models`, and `routes`. Keep components free from direct Supabase subscriptions, use `RealtimeManager`, and route writes through `sync/mutationQueue`. Use responsive WebP/AVIF sources with explicit dimensions and prefetch only likely next destinations.
