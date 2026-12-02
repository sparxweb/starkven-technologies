# STARKVEN Technologies — Authentication Navigation Root Cause Investigation

## 1. Summary of Root Causes
1. **Next.js Client Router Prefetch Cache on `/login` and `/signup`**:
   - `<Link href="/login">` and `<Link href="/signup">` in `Navbar.tsx`, `MobileNavigation.tsx`, `FooterPortalLinks.tsx`, `ContactAuthCta.tsx`, and `PackagesSection.tsx` had default Next.js prefetching enabled.
   - When a visitor browsed while logged out, Next.js cached the logged-out RSC payloads for `/login` and `/signup`. After signing in, client-side navigation to `/login` or `/signup` could serve the cached payload without triggering a fresh server hit to `src/proxy.ts`, and `LoginForm.tsx` / `SignupForm.tsx` had no client-side `useAuth().isAuthenticated` guard.
2. **Router Cache Sync on Auth State Change (`AuthProvider.tsx`)**:
   - `AuthProvider.tsx` updated React state on `onAuthStateChange()`, but did not call `router.refresh()` when auth state transitioned (`logged out <-> logged in`), leaving cached Server Components / prefetched segments stale until a manual full reload.
3. **Residual Auth Copy on Public Sections (`PackagesSection.tsx`)**:
   - Even when `isAuthenticated` was `true` and the buttons switched to `Open Custom Project Configurator`, the Customer Workspace banner copy on `/packages` still displayed `"Sign in or create a free STARKVEN client account..."`.

## 2. Component & Route Audit Table

| File Path | Component / Route | Auth State Source | Client / Server | Finding |
| --- | --- | --- | --- | --- |
| `src/app/layout.tsx` | `RootLayout` | `createSupabaseServerClient().auth.getUser()` + `isEmailVerifiedUser()` | Server | Passes `initialUser` to `<AuthProvider>` for zero-flicker SSR. |
| `src/components/auth/AuthProvider.tsx` | `AuthProvider` | `getSession()` + `onAuthStateChange()` | Client | Needed `router.refresh()` on auth-state transitions to invalidate client Router Cache. |
| `src/lib/supabase/client.ts` | `createSupabaseBrowserClient` | Singleton `createBrowserClient` | Client | Reuses one browser Supabase client instance. |
| `src/components/layout/Navbar.tsx` | `Navbar` | `useAuth()` | Client | Hides `Login` / `Create Account` and shows `Dashboard` + avatar menu when authenticated. Added `prefetch={false}` on auth links. |
| `src/components/layout/MobileNavigation.tsx` | `MobileNavigation` | `useAuth()` | Client | Mirrors `Navbar`; added `prefetch={false}` on auth links. |
| `src/components/layout/FooterPortalLinks.tsx` | `FooterPortalLinks` | `useAuth()` | Client | Shows `Dashboard`, `Profile`, `Settings` when authenticated; `Client Login`, `Create Account` when logged out. |
| `src/components/marketing/ContactAuthCta.tsx` | `ContactAuthCta` | `useAuth()` | Client | Shows `Configure New Project` + `Open Dashboard` when authenticated; `Create Account` + `Login to Portal` when logged out. |
| `src/components/marketing/PackagesSection.tsx` | `PackagesSection` | `useAuth()` | Client | Routes CTAs to `/portal/request-project` when authenticated, `/signup?next=...` when logged out; updated banner text for authenticated users. |
| `src/app/login/page.tsx` & `src/components/auth/LoginForm.tsx` | `LoginPage` / `LoginForm` | Server `getUser()` + Client `useAuth()` | Both | Server redirects authenticated users; added client `useAuth().isAuthenticated` guard + redirect against Router Cache hits. |
| `src/app/signup/page.tsx` & `src/components/auth/SignupForm.tsx` | `SignupPage` / `SignupForm` | Server `getUser()` + Client `useAuth()` | Both | Server redirects authenticated users; added client `useAuth().isAuthenticated` guard + redirect against Router Cache hits. |
| `src/lib/supabase/middleware.ts` (`src/proxy.ts`) | `updateSession` | `supabase.auth.getUser()` + `isEmailVerifiedUser()` | Edge/Proxy | Protects `/portal/*` and redirects authenticated `/login` & `/signup` requests to validated `next` or `/portal`. |
