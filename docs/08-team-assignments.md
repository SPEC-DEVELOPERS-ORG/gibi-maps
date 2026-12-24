# 08 · Team assignments and file ownership

These are planned assignments for one Next.js App Router application. Paths are relative to the repository root and describe files to create during implementation. Names in `[brackets]` are literal Next.js folder names. The [task backlog](09-task-backlog.md) gives the exact files and acceptance criteria for each ticket.

| Team member | Owns | First assignment | Review |
| --- | --- | --- | --- |
| **Salahadin** | Advanced engineering. PostgreSQL schema and constraints, server-only campus lookup, concurrent publication, rollback, and data isolation tests. | `GM-02` · Build the scoped database schema and server-side lookup. | Abdisa reviews. |
| **Edom** | Public pages. University directory, campus and place pages, and accessible page states. | `GM-05` · Build the home directory and its empty state. | Abdisa reviews and pairs on the first Server Component. |
| **Yanet** | Leaflet map. Browser mounting, markers, viewport, and imagery fallback. | `GM-06` · Show a fictional campus viewport and one fictional marker. | Abdisa reviews and pairs on the first browser-only component. |
| **Mekdes** | Campus search and filtering. Plain GET form, validation messages, and pure matching tests. | `GM-04` · Build the filter form using sample categories. | Abdisa reviews and pairs on the first filter test. |
| **Abdisa** | Main reviewer. Scope and shared interfaces, app setup, cross-feature acceptance, and release readiness. | `GM-01` · Set up the app and give each developer a working starting point. | Salahadin reviews Abdisa’s code PRs. |

## Where planned paths live now

The repository has separate `backend/`, `frontend/`, and `dashboard/` apps, so the `src/...` paths in the planning documents map as follows. Owners are unchanged. Folders marked *new* are created by their ticket.

| Planned path | Current path | Owner |
| --- | --- | --- |
| `src/app/` pages | `frontend/src/app/`, same file names | Edom |
| `src/features/directory/`, `map/`, `search/` | `frontend/src/features/`, same folder names | Edom, Yanet, Mekdes |
| `src/features/search/filter-places.ts` | `backend/src/search/filter-places.ts` (*new*), because search aliases never leave the backend | Mekdes, with Salahadin for the route |
| `src/app/layout.tsx` | `frontend/src/app/layout.tsx` | Abdisa |
| `src/app/globals.css` | `shared/styles/base.css` for both apps, `frontend/src/app/app.css` for the frontend | Abdisa |
| `src/lib/campus-types.ts` | `shared/src/campus-types.ts` | Abdisa |
| `src/app/healthz/` | `backend/src/app.ts` | Abdisa |
| `src/server/db.ts`, `campus-registry.ts`, `place-directory.ts` | `backend/src/data/postgres-repository.ts` | Salahadin |
| Other `src/server/` files | `backend/src/` | Salahadin |
| `db/migrations/`, `scripts/campus/` | `backend/db/migrations/`, `backend/scripts/campus/` (*new*) | Salahadin |
| `tests/fixtures/sample-campuses.json` | `backend/src/data/sample-campuses.ts`, also used when no database is set | Salahadin |
| `tests/unit/`, `tests/integration/` | `test/` inside the app being tested | Owner of the code |
| `tests/e2e/` | `e2e/` (*new*) | Abdisa |

`dashboard/` has no owner or ticket in this plan yet.

## Where each person works

The paths below are the planned ones. Translate them with the table above.

| Owner | Primary file area | Handoff |
| --- | --- | --- |
| Salahadin | `db/migrations/`, `src/server/`, `scripts/campus/`, and `tests/integration/` | Supplies typed, server-only reads for published university, campus, and place data. Supplies sample loader and release operations. |
| Edom | `src/app/page.tsx`, `src/app/universities/[universitySlug]/campuses/[campusSlug]/`, and `src/features/directory/` | Composes the page using Salahadin’s data, Mekdes’s search, and Yanet’s map. Owns the campus and place route files and the page-side wiring. |
| Yanet | `src/features/map/` | Exports one map component that accepts a viewport and public GeoJSON. Edom imports it and provides the data. |
| Mekdes | `src/features/search/` and `tests/unit/campus-search.test.ts` | Exports the filter form, and the search helper used by the backend. Edom shows the backend’s results in both the list and map. |
| Abdisa | App shell and config, `src/lib/campus-types.ts`, `src/app/healthz/`, `.github/workflows/`, and `tests/e2e/` | Publishes the shared types and integration expectations before feature work, then reviews and verifies the complete flow. |

## How the features meet

1. Abdisa and Salahadin agree on the fields in `src/lib/campus-types.ts` using the [web and data contracts](03-contracts.md). Abdisa lands the shared types and app shell first so the three feature branches can start with fictional inputs.
2. Salahadin supplies the published campus lookup. It resolves the university and campus together and keeps evidence and operator details server-side. Edom uses this lookup in the campus and detail pages.
3. Mekdes’s search helper runs in the backend, where place aliases are available. The filter form submits to the campus page with GET, and the page forwards `q` and `category` to the backend. The backend returns matching places or a validation state. Edom uses that one result for both the directory list and the browser map payload. Salahadin adds the query parameters to the campus route with Mekdes.
4. Yanet’s map accepts only the approved viewport and the public properties listed in the contracts. It works with a fictional fixture during development. Edom wires it into both pages once the component is ready.

Each file has a primary owner. If your task needs a change in another person’s file, agree on the handoff with that owner before editing. Edom owns the integration changes to public routes. Abdisa approves shared type changes and reviews the team’s PRs. Salahadin reviews Abdisa’s PRs. The JiT steward is a separate institutional role and approves geographic data for release.
