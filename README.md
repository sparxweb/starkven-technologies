# STARKVEN Technologies

**Building Ideas. Engineering the Future.**

Digital Growth & Technology Agency platform built with Next.js (App Router), TypeScript, Tailwind CSS, and Supabase.

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture, route map, domain separation (`contact_messages` vs `enquiries` vs `projects`), PostgreSQL/Supabase schema, RLS & admin role-management, SSR auth lifecycle, scalability, and environment separation.
- [DEVELOPMENT.md](./DEVELOPMENT.md) — Phased implementation plan, live progress checklist, and mandatory security testing checklist.

## Project Status

**Phase 1 (Design System, Application Foundation & Homepage)** is implemented on Next.js `16.4.6` (App Router), React `19.3.1`, TypeScript `5.9.3`, and Tailwind CSS `4.3.5`. Deployment provider selection remains deferred.

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. Available verification scripts:

- `npm run lint` — ESLint 9 flat config (`eslint-config-next`)
- `npm run typecheck` — `tsc --noEmit`
- `npm run build` — Production build
