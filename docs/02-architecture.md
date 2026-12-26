# 02 · Architecture and decisions

> **Structure update (December 2026).** Following `.coderabbit.yaml`, the repository has a single shared `backend/` API, a React `dashboard/` for administration, and a `frontend/` for visitors. The frontend is a Next.js App Router application. It reads campus data from the backend over HTTP (`API_URL`) and never from PostgreSQL. Database access, publication, and operator commands belong to `backend/`. Server rendering stays, so pages work without JavaScript (FR-02). See the [README](../README.md) for the layout and the [path map](08-team-assignments.md#where-planned-paths-live-now) for planned files.

## System shape

A Next.js App Router application, `frontend/`, serves visitors. It reads all campus data over HTTP from the shared `backend/` API and holds no database credentials. Staff use `dashboard/`, a React application that calls the same API. React Server Components render the directory, search results, and place details as HTML. A small Client Component loads Leaflet in the browser. PostgreSQL stores campus identity, immutable releases, the currently published release for each campus, and publication history. TypeScript operator commands live in `backend/` and run separately under a privileged operator identity. An optional approved basemap serves imagery directly to the browser. [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)

```mermaid
flowchart LR
    V[Visitor browser] -->|HTTPS| W[frontend: Next.js on Node.js]
    A[Staff browser] -->|HTTPS| D[dashboard: React]
    W -->|HTTP, API_URL| B[backend: Express API]
    D -->|HTTPS, VITE_API_URL| B
    B -->|Campus and release reads| DB[(PostgreSQL)]
    O[Release operator] -->|Restricted commands| P[Publication module]
    S[Campus steward] -->|Approval of artifact digest| O
    P -->|Validate and publish| DB
    V -.->|Optional approved tiles| M[Basemap provider]
```

## Module ownership

| Module | Owns | Uses |
| --- | --- | --- |
| Campus registry (`backend/`) | University and campus identities, immutable public slugs, current-release lookup, and published campus discovery | Server-only PostgreSQL access with parameterized queries |
| Place directory (`backend/`) | Campus-scoped list, search, category filtering, details, and building public page data from a single release | Campus registry and the public release schema |
| Web presentation (`frontend/`) | App Router pages, URL parameters, React Server Components, accessibility, page errors, and the Leaflet Client Component | The backend API, through the typed client in `shared/` |
| Publication (`backend/`) | Candidate validation, digest checking, approval records, immutable release creation, rollback, withdrawal, and audit transactions | Campus registry and the shared release schema |
| Deployment configuration | Environment settings, credentials, static files, basemap settings, health check, and runtime logging | Managed hosting and database services |

Keep App Router entry points thin. Server Components load data through `frontend/src/lib/api.ts`, which calls the backend. The backend is the only code that reads the database. The browser map receives only the public place data for the page. Keep publication out of the public API routes. The publication commands are the sole writers of campus data and live pointers. Separate runtime and operator database credentials so public API requests cannot mutate release state or read approvals and audit details. The delivery lead confirms the grants before staging. [Next.js backend patterns](https://nextjs.org/docs/app/guides/backend-for-frontend)

App Router entry points live in `frontend/src/app/`, public UI modules in `frontend/src/features/`, shared public types in `shared/src/campus-types.ts`, and database access in `backend/src/`. Database migrations will live in `backend/db/migrations/`. Salahadin owns the operator entry points in `backend/scripts/campus/`. See the [file ownership map](08-team-assignments.md) for individual boundaries and planned paths.

## Proposed architectural decisions

| ID | Decision and reasoning | Cost or trigger to revisit |
| --- | --- | --- |
| ADR-01 | Use Next.js App Router with TypeScript, Node.js, PostgreSQL, and Leaflet. Use one repository with a shared Express API, a Next.js visitor site, and a React dashboard. One API gives both apps the same data rules and keeps database credentials out of them. App Router supplies routing and server rendering for the public pages. Keeping browser interactivity in the map component gives beginners a clear boundary to work within. | Three deployments to run, and an HTTP request for each page load. Teach the server and client boundary during onboarding. Pin supported versions and select the database driver, migration, and test tooling during foundation. [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) · [Leaflet](https://leafletjs.com/) |
| ADR-02 | Use `/universities/{universitySlug}/campuses/{campusSlug}` as the public scope and one shared schema. Resolve both slugs together. Campus ownership and the live release relationship are enforced in the database. | University-specific hosting or data residency would require a new decision. [PostgreSQL constraints](https://www.postgresql.org/docs/18/ddl-constraints.html) |
| ADR-03 | Store each bounded data release as an immutable JSONB snapshot. Public reads resolve one approved snapshot per request. Atomic pointer changes support publication and rollback without editing data in place. | Loading a campus snapshot on every request trades query efficiency for simple release semantics. Revisit relational per-place storage or indexing only if payload caps, search needs, or measured response times require it. |
| ADR-04 | Render directory and detail pages on the server and pass the approved map data to the Leaflet Client Component. Use ordinary links and GET forms so browsing and searching work before hydration and with JavaScript disabled. Use WGS 84 GeoJSON and plain coordinate and bounding-box validation. | Spatial queries, complex geometry, and route networks would justify a new data and dependency decision. [GeoJSON RFC 7946](https://www.rfc-editor.org/rfc/rfc7946.html) |
| ADR-05 | Use restricted operator commands and an evidence-backed steward sign-off. A repeatable release procedure and two-person approval cover the initial publication workload with few privileged surfaces. | Reconsider an editing interface when review volume or campus ownership demands delegated access. |
| ADR-06 | Serve readable pages independently of basemap imagery. Enable outside tiles per environment only after approval of the provider, attribution, usage terms, and privacy implications. | Imagery quality, usage limits, or privacy requirements may favor a different provider or an approved local basemap. |

## Deployment and security

Use separate databases and credentials for local development, staging, and production. On shared PostgreSQL clusters, grant application and publication access through the [database-specific roles](../README.md#database). Only the backend connects to the managed PostgreSQL instance.

Deploy the backend and Next.js frontend on Node.js behind HTTPS. Keep the dashboard local until staff sign-in and backend role checks are enforced. Once both controls are in place, serve the dashboard as static files behind HTTPS. [Staff access requirements](01-requirements.md#accounts-and-access)

Staging normally uses synthetic geography. Any real staging preview requires restricted access and steward authorization. Render catalog routes on request, read live releases without persistent Next.js caching, and ensure HTML responses include `Cache-Control: no-store` through the hosting layer. Use full document navigation for campus and place links at launch so each navigation reads the live release after publication, rollback, or withdrawal. Cache fingerprinted static assets. [Next.js navigation](https://nextjs.org/docs/app/getting-started/linking-and-navigating) · [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)

Render place data as React text and pass serializable public props across the client boundary. Use validated configuration and a restrictive content security policy that supports Next.js scripts and explicitly allows any approved imagery origin. Keep credentials in server-only environment settings backed by the hosting secret store. Use named operator identities, least-privilege command access, and HTTPS in staging and production. Operational logs record route patterns, response class, and timing. Exclude visitor query strings, raw credentials, and evidence. The audit log for operators has separate access and purpose.
