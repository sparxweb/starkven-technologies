# Contributing to STARKVEN Technologies

Development workflow is documented for **Windows PowerShell** (no WSL or Linux required).

## Prerequisites

- Node.js **24** (see `.nvmrc`; `engines.node >= 22.18.0`)
- npm
- Git for Windows

## Local Setup (PowerShell)

```powershell
git clone https://github.com/sparxweb/starkven-technologies.git
cd starkven-technologies
npm ci
Copy-Item .env.example .env.local
# Fill in your non-production Supabase/Resend values in .env.local (never commit it)
npm run dev
```

## Verification Commands

```powershell
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint 9
npm test            # Native node:test suite (79 tests across 19 files)
npm run build       # Next.js 16 production build
npm run test:e2e    # Playwright Chromium E2E tests (desktop + mobile)
```

## Branch Strategy

- **`main`** — Production-ready, approved code only. No direct commits.
- **`develop`** — Integration branch for reviewed work.
- Short-lived branches created from `develop`:
  - `feature/<scope>` (e.g., `feature/package-builder`, `feature/security-rls`)
  - `fix/<scope>` (e.g., `fix/auth-session`, `fix/mobile-navigation`)
  - `hotfix/<scope>` (merge into both `main` and `develop`)
  - `release/vX.Y.Z`
  - `chore/<scope>` / `docs/<scope>` / `qa/<scope>` / `automation/<scope>`

```powershell
git checkout develop
git pull origin develop
git checkout -b feature/my-change
# make changes and verify
git add <files>
git commit -m "feat: describe change"
git push -u origin feature/my-change
```

## Conventional Commits

- `feat:` — new functionality
- `fix:` — bug fix
- `security:` — security hardening
- `docs:` — documentation
- `refactor:` — internal code refactor
- `test:` — tests
- `chore:` — maintenance / CI / deps

## Database Migrations

- Add sequential, additive SQL files under `supabase/migrations/` (`019_...sql`).
- Always enable Row Level Security (`ENABLE ROW LEVEL SECURITY`) on new tables.
- Pin `SET search_path` on every `SECURITY DEFINER` function.
- Never run destructive `DROP TABLE` / `TRUNCATE` statements against live customer data without explicit owner approval and a verified backup.
