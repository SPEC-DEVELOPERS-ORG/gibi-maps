# 06 · Developer onboarding

## Before implementation

Read the [requirements](01-requirements.md), then follow the campus request path in the [architecture](02-architecture.md). Review [geographic data and publication](04-geographic-data.md) before handling any map data. Learn how to trace one requirement from its acceptance criterion to a planned test in the [verification plan](07-verification.md).

The repository is at the documentation stage. The delivery plan schedules project setup for the foundation phase after implementation is authorized. Exact commands and dependency pins will be recorded with that setup. Start with the App Router distinction between Server Components, which can read the database through server-only modules, and Client Components, which run browser interactivity such as the Leaflet map. [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)

## Local workflow once the project is bootstrapped

1. Clone the team repository and install the supported Git, Node.js, npm, and PostgreSQL versions from the foundation setup guide. React, TypeScript, and Next.js come from the locked project dependencies.
2. Run `npm ci` after the lockfile is available. Start a dedicated local PostgreSQL database on the same major version as staging.
3. Copy the checked-in configuration example to the ignored local environment file and fill in the local settings. Expect separate local database credentials for web reads and operator commands, plus optional imagery configuration. Keep secrets server-only, and keep production credentials and evidence out of developer machines and Git.
4. Run the documented migration and sample data scripts. Start the Next.js development server with `npm run dev` once the foundation phase adds the script. Open the directory and confirm the sample banner. Try two fictional universities and reuse a campus and place slug across different scopes to see how URL resolution works.
5. Run the type checks, production build, database-backed tests, and formatting checks used by CI. Before opening a PR, validate the affected route or operator workflow. For server and map changes, check which data crosses the client boundary.

## First contribution

Find your starter ticket and its exact files in the [team assignments](08-team-assignments.md) and [backlog](09-task-backlog.md). Edom starts with the directory empty state, Yanet with one fictional marker, and Mekdes with the campus filter form. Pair with Abdisa on the first pass. Use fictional data in fixtures and screenshots. Update contract or acceptance text in the same PR when the change modifies observable behavior.

A change is ready to merge when the linked acceptance criteria are met, relevant CI checks pass, affected docs agree, and the assigned reviewer approves it. Abdisa is the main reviewer, and Salahadin reviews PRs authored by Abdisa. Follow the [Git and review workflow](10-git-workflow.md) for branch names and handoffs.
