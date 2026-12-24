# 06 · Developer onboarding

## Before implementation

Read the [requirements](01-requirements.md), then follow the campus request path in the [architecture](02-architecture.md). Review [geographic data and publication](04-geographic-data.md) before handling any map data. Learn how to trace one requirement from its acceptance criterion to a planned test in the [verification plan](07-verification.md).

The repository is an npm workspace with `backend/` (Express API), `frontend/` (Next.js), `dashboard/` (React with Vite), and `shared/` (types and the API client). The [README](../README.md) lists setup commands and scripts. Start by tracing one request: `frontend/src/proxy.ts` checks the campus exists, a page in `frontend/src/app/` loads it through `frontend/src/lib/api.ts`, and a backend route reads it from the campus repository. Then learn the difference between Server Components, which render the page as HTML, and Client Components, which run in the browser, such as the Leaflet map. [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)

## Local workflow once the project is bootstrapped

1. Clone the team repository and install Git, Node.js 24, and npm. Everything else comes from the locked project dependencies.
2. Run `npm ci` from the repository root. PostgreSQL is needed only for backend data work. The README has the setup steps.
3. Copy each `.env.example` to its ignored local file, as shown in the [README](../README.md). Only `backend/` will hold database credentials, with separate ones for public reads and operator commands. `frontend/` and `dashboard/` need just the backend address. Keep secrets server-only, and keep production credentials and evidence out of developer machines and Git.
4. Start `npm run dev:backend` and `npm run dev:frontend` in separate terminals. Open the directory and confirm the sample banner. Compare the `main` campus of both fictional universities to see how the same slug resolves in different scopes.
5. Run what CI runs: `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. Before opening a PR, try the affected page or route. For API changes, check which fields reach the browser.

## First contribution

Find your starter ticket and its exact files in the [team assignments](08-team-assignments.md) and [backlog](09-task-backlog.md). Edom starts with the directory empty state, Yanet with one fictional marker, and Mekdes with the campus filter form. Pair with Abdisa on the first pass. Use fictional data in fixtures and screenshots. Update contract or acceptance text in the same PR when the change modifies observable behavior.

A change is ready to merge when the linked acceptance criteria are met, relevant CI checks pass, affected docs agree, and the assigned reviewer approves it. Abdisa is the main reviewer, and Salahadin reviews PRs authored by Abdisa. Follow the [Git and review workflow](10-git-workflow.md) for branch names and handoffs.
