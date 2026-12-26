# Gibi Maps

Campus maps and place directory for universities. Visitors pick a campus, then browse and search its buildings, offices, and services on a phone or desktop. The first deployment is planned for Jimma Institute of Technology. Only verified, steward-approved data may reach production.

Product and engineering plans live in [`docs/`](docs). Start with the [requirements](docs/01-requirements.md) and the [onboarding guide](docs/06-onboarding.md).

## Layout

One shared backend, two apps, and a small shared package, managed as npm workspaces:

```
backend/     Express 5 API on Node.js 24. The only backend, used by both apps.
  src/routes/    HTTP routes (public, read-only for now)
  src/data/      Campus repository: PostgreSQL, or sample data in memory
  db/migrations/ Database schema, one numbered SQL file per change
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

npm run dev:backend     # http://localhost:4000, API docs at /docs
npm run dev:frontend    # http://localhost:3000
npm run dev:dashboard   # http://localhost:5174
```

You do not need a database to start: without `DATABASE_URL`, the local backend serves fictional sample campuses from memory. With `APP_ENV=production` it serves no sample data at all, and it refuses to start if `APP_ENV` is missing. The frontend refuses to start without `API_URL` and `FRONTEND_API_KEY`, and the dashboard refuses to build without `VITE_API_URL`.

GM-01 pins Leaflet and its TypeScript definitions in `frontend/` for GM-06. GM-04 can use `caseFold` from `unicode-case-folding` in `backend/` for names, aliases, and queries.

## Database

Only needed when you work on the backend's data. Use PostgreSQL 16 or newer. Run migrations as a dedicated database owner with permission to create roles. The examples below use a local database named `gibi_maps`. Choose a unique database name and separate logins for each environment on a shared cluster.

```bash
createdb gibi_maps
# In backend/.env, set MIGRATION_DATABASE_URL to your own (owner) login, then:
npm run db:migrate -w backend
psql gibi_maps -c "CREATE ROLE gibi_local_api LOGIN IN ROLE gibi_web_gibi_maps"
psql gibi_maps -c "CREATE ROLE gibi_local_seed LOGIN IN ROLE gibi_operator_gibi_maps"
psql gibi_maps -c "\password gibi_local_api"
psql gibi_maps -c "\password gibi_local_seed"
# In backend/.env, set DATABASE_URL to the gibi_local_api login and
# OPERATOR_DATABASE_URL to the gibi_local_seed login, then:
npm run db:seed -w backend
# Restart the backend.
```

`db:seed` publishes the fictional campuses from [`backend/src/data/sample-campuses.ts`](backend/src/data/sample-campuses.ts): two universities, one with two campuses, and slugs reused between them. Run it again after changing that file. It works only with `APP_ENV=local` or `staging`, and refuses any database that contains verified campus data.

Use a dedicated database and operator login for sample staging. Set `APP_ENV=staging` there and show the **Sample data** label. Automated tests use isolated databases with local settings. Keep verified previews in a separate database. Seeding refuses revoked artifacts and rolls back the whole batch if a competing publisher commits verified data before the loader acquires the campus lock.

The `live_campuses` view excludes revoked releases and requires a matching steward approval for each verified release.

- **`gibi_web_<database>`** grants the API login access to the live view.
- **`gibi_operator_<database>`** grants each named operator permission to add records and move the live pointer. Grant each login membership only in its own database's group. Keep the sample loader's login out of every verified database's groups.
- **Never edit a migration that has been merged.** Add the next numbered file.

### Upgrading an existing database

Apply migration 003 to **each** database on the cluster during a coordinated maintenance window. Stop API and operator sessions first. Run `npm run db:migrate -w backend` in each environment. The migration revokes the old shared grants and public connection rights in the target database. It creates new groups based on the database name and fails if those names already exist. A dropped database leaves its groups in the cluster, so inspect old memberships before reusing a name.

Provision separate logins as above, update each environment's connection URLs and restart the API. Audit explicit connection grants and inherited memberships for the old logins. Verify that the sample login can seed its own database and is denied a connection to the verified database. Use a distinct database owner for each environment.

To run the database tests, set `TEST_DATABASE_URL` to a disposable PostgreSQL cluster where the test administrator may create and drop databases and roles. The integration suite checks isolation across two databases. CI always runs it.

## Scripts

Run from the repository root. Each one runs across every workspace.

| Command | What it does |
| --- | --- |
| `npm run lint` | ESLint, including type-aware and React hooks rules |
| `npm run typecheck` | TypeScript in all workspaces |
| `npm test` | Vitest suites in every workspace. The frontend suite builds the app and checks its HTML without JavaScript. |
| `npm run db:migrate -w backend` | Apply new database migrations |
| `npm run db:seed -w backend` | Load the fictional sample campuses |
| `npm run build` | Production builds of `frontend/` and `dashboard/` |

CI runs all four on every pull request to `staging` or `main`. CodeRabbit reviews pull requests using the path rules in [`.coderabbit.yaml`](.coderabbit.yaml).

## API

With the backend running, open <http://localhost:4000/docs> for interactive Swagger docs. The raw OpenAPI document, for tools such as Postman, is at `/openapi.json`. Production serves neither.

When you add or change a route, update [`backend/src/openapi.ts`](backend/src/openapi.ts) in the same pull request. Tests fail if a route is undocumented or a real response does not match its schema.

| Request | Response |
| --- | --- |
| `GET /healthz` | `200` when published data can be read, `503` otherwise |
| `GET /api/universities` | Universities with at least one published campus |
| `GET /api/universities/:universitySlug/campuses/:campusSlug` | Campus, categories, and places. `404` if unknown or unpublished. |
| `GET /api/universities/:universitySlug/campuses/:campusSlug/places/:placeSlug` | One place with its category. `404` if it is not in the live release. |

Responses are `Cache-Control: no-store`, so publication and withdrawal show up on the next request. Shapes are typed in [`shared/src/campus-types.ts`](shared/src/campus-types.ts).

## Backend security

| Protection | How it works |
| --- | --- |
| Security headers | [helmet](https://helmetjs.github.io/) defaults on every response |
| Rate limiting | 100 requests a minute per address, then `429` with `Retry-After`. `/healthz` is exempt. |
| Frontend key | The frontend server makes requests for every visitor from one address, so it sends `FRONTEND_API_KEY` and is not limited. Set the same random value in both apps: `openssl rand -hex 32`. |
| CORS | Browsers may call the API only from `CORS_ORIGINS` |
| Slow clients | Connections that take too long to send a request are closed |
| Errors | Responses never include stack traces or internal details |

Before deploying, set `TRUST_PROXY_HOPS` to the number of proxies in front of the backend, use HTTPS between the apps, and limit page views at the frontend's host, since the backend does not limit the frontend. Counts are kept in memory, so running several backend instances needs a shared store.

## Ground rules

- `shared/src/campus-types.ts` is the contract between backend and apps. Changes go through review by the technical lead.
- The API sends only public fields. Search aliases, evidence, approvals, and internal IDs stay on the server.
- Fixtures, screenshots, and staging use fictional data. Real geography needs steward approval ([docs/04](docs/04-geographic-data.md)).
- Frontend pages must work without JavaScript (FR-02). Use plain links and GET forms, and do not add `loading.tsx` to campus routes, because it breaks real 404 responses.
- `VITE_` variables are bundled into browser code. Never put secrets in them.
- Branch per ticket (`feat/gm-06-campus-map`) and put the ticket ID in the PR title ([git workflow](docs/10-git-workflow.md)).

## Not built yet

- Commands to publish, correct, and withdraw real campuses (GM-09, GM-10)
- Search and filters (GM-04), Leaflet map (GM-06), place detail pages (GM-08)
- Sign-in: required for staff in `dashboard/`, optional for students in `frontend/`, and never needed to use the maps ([decision](docs/01-requirements.md#accounts-and-access)). Until staff sign-in exists, the dashboard must not be deployed.
- An automatic formatter, and browser tests in CI
