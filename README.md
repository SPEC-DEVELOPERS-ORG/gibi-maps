# Gibi Maps

Campus maps and place directory for universities. Visitors pick a campus, then browse and search its buildings, offices, and services on a phone or desktop. The first deployment is planned for Jimma Institute of Technology. Only verified, steward-approved data may reach production.

Product and engineering plans live in [`docs/`](docs). Start with the [requirements](docs/01-requirements.md) and the [onboarding guide](docs/06-onboarding.md).

## Layout

One shared backend, two apps, and a small shared package, managed as npm workspaces:

```
backend/     Express 5 API on Node.js 24. The only backend, used by both apps.
  src/routes/    HTTP routes (public, read-only for now)
  src/data/      Campus repository: in-memory SAMPLE data until PostgreSQL (GM-02)
frontend/    Next.js app for students, staff, and visitors, rendered on the server
  src/app/       Pages: keep them thin
  src/features/  Page sections, one folder per feature (directory, map, search)
  src/proxy.ts   Sends complete 404 and outage pages, even without JavaScript
dashboard/   React + Vite admin app (read-only preview, no sign-in yet)
shared/      Types, slug helpers, typed API client, and base styles
docs/        Requirements, architecture, contracts, and plans
```

The apps reach the backend only through an environment variable: `API_URL` for the frontend, read on its server, and `VITE_API_URL` for the dashboard, built into its browser code. Never add a second backend or call the database from an app.

## Getting started

```bash
nvm use                                   # Node.js 24, from .nvmrc
npm ci
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
cp dashboard/.env.example dashboard/.env.local

npm run dev:backend     # http://localhost:4000
npm run dev:frontend    # http://localhost:3000
npm run dev:dashboard   # http://localhost:5174
```

Until GM-02 adds PostgreSQL, the backend serves fictional sample campuses. With `APP_ENV=production` it serves no sample data at all, and it refuses to start if `APP_ENV` is missing. The frontend refuses to start without `API_URL`, and the dashboard refuses to build without `VITE_API_URL`.

## Scripts

Run from the repository root. Each one runs across every workspace.

| Command | What it does |
| --- | --- |
| `npm run lint` | ESLint, including type-aware and React hooks rules |
| `npm run typecheck` | TypeScript in all workspaces |
| `npm test` | Vitest suites in every workspace. The frontend suite builds the app and checks its HTML without JavaScript. |
| `npm run build` | Production builds of `frontend/` and `dashboard/` |

CI runs all four on every pull request to `staging` or `main`. CodeRabbit reviews pull requests using the path rules in [`.coderabbit.yaml`](.coderabbit.yaml).

## API

| Request | Response |
| --- | --- |
| `GET /healthz` | `200 {"status":"ok"}` |
| `GET /api/universities` | Universities with at least one published campus |
| `GET /api/universities/:universitySlug/campuses/:campusSlug` | Campus, categories, and places. `404` if unknown or unpublished. |

Responses are `Cache-Control: no-store`, so publication and withdrawal show up on the next request. Shapes are typed in [`shared/src/campus-types.ts`](shared/src/campus-types.ts).

## Ground rules

- `shared/src/campus-types.ts` is the contract between backend and apps. Changes go through review by the technical lead.
- The API sends only public fields. Search aliases, evidence, approvals, and internal IDs stay on the server.
- Fixtures, screenshots, and staging use fictional data. Real geography needs steward approval ([docs/04](docs/04-geographic-data.md)).
- Frontend pages must work without JavaScript (FR-02). Use plain links and GET forms, and do not add `loading.tsx` to campus routes, because it breaks real 404 responses.
- `VITE_` variables are bundled into browser code. Never put secrets in them.
- Branch per ticket (`feat/gm-06-campus-map`) and put the ticket ID in the PR title ([git workflow](docs/10-git-workflow.md)).

## Not built yet

- PostgreSQL schema, migrations, and publication commands (GM-02, GM-03, GM-09, GM-10)
- Search and filters (GM-04), Leaflet map (GM-06), place detail pages (GM-08)
- Sign-in: required for staff in `dashboard/`, optional for students in `frontend/`, and never needed to use the maps ([decision](docs/01-requirements.md#accounts-and-access)). Until staff sign-in exists, the dashboard must not be deployed.
- An automatic formatter, and browser tests in CI
