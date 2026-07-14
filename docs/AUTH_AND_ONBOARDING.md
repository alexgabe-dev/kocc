# Authentication and onboarding

## Flow

`/welcome` → authentication → `/onboarding/age` → `/onboarding/profile` → `/onboarding/group` → `/onboarding/notifications` → `/app/home`.

The `AuthProvider` owns session restoration and Supabase subscription cleanup. UI components only use `activeAuthService` or `useAuth`; they do not call Supabase Auth directly. Guards hold their loading state until the session and profile are resolved, preventing redirect flashes.

## Supabase setup

1. Create a Supabase project and place its project URL and publishable anon key in `.env`.
2. In Authentication → URL Configuration add `http://localhost:5173/auth/callback` and the production equivalent to allowed redirect URLs.
3. Enable Email, Google, and Apple providers as required. Set `VITE_GOOGLE_AUTH_ENABLED` and `VITE_APPLE_AUTH_ENABLED` only when their dashboard configuration is complete.
4. Run `supabase db push` (or apply `supabase/migrations/202607140001_auth_onboarding.sql`). The migration creates profiles, groups, membership/invite tables, RPCs, RLS, and the `avatars` storage bucket/policies.

## Security model

The browser uses only `VITE_SUPABASE_ANON_KEY`; never expose the service role key. Profile validation exists in both Zod and database constraints. Invitation redemption is the transaction-safe `join_group_by_invite` RPC: direct membership inserts are not a valid client path. Callback redirects are generated only from `VITE_APP_URL` plus `/auth/callback`.

Avatar uploads accept only image MIME types and enforce a 2 MB client and bucket limit. Production logging must never include authentication tokens, magic-link URLs, or raw Supabase errors.

## Offline and mocks

Auth mutations require a connection and show a human-readable error when unavailable. Onboarding form draft data is stored in IndexedDB (`kocc` / `onboardingDraft`) until its step is saved. Existing Supabase sessions restore from the SDK persistence layer.

For UI development without Supabase, use `VITE_ENABLE_AUTH_MOCKS=true` in development only. The mock conforms to `AuthService` and is excluded from production behavior.

## Testing

`npm test` runs pure validation and route-state unit tests. `npm run test:e2e` runs Playwright flows; set `VITE_ENABLE_AUTH_MOCKS=true` and install browsers with `npx playwright install` first.
