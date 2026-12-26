# 05 · Delivery plan

> **Paths in this document predate the current layout.** Ownership and acceptance criteria still apply. Use the [path map](08-team-assignments.md#where-planned-paths-live-now) to find where each planned file goes.

The phases below specify dependencies and exit conditions. Set dates after kickoff, once campus data access and team availability are known. Geographic verification can run alongside development with synthetic data.

## Five-person team

| Owner | Primary work | Review and backup |
| --- | --- | --- |
| Abdisa · Technical lead and main reviewer | Scope, shared contracts, developer setup, mentorship, integration, and go-live decisions | Salahadin reviews Abdisa’s code PRs |
| Salahadin · Delivery and data lead | PostgreSQL, campus isolation, publication, hosting, and operator duties | Abdisa reviews and coordinates fallback operator access |
| Edom · Public pages | Directory, campus and place routes, and accessible page states | Abdisa reviews and pairs on the first App Router page |
| Yanet · Map | Leaflet component, markers, viewport, and imagery fallback | Abdisa reviews and pairs on the first browser-only component |
| Mekdes · Search | Filter UI, matching, and validation tests | Abdisa reviews and pairs on the first filter test |

The authorized campus steward is an external release dependency. Assign a named steward and delegate in kickoff. The steward role must be held by a different person from the operator for a given publication.

## Phases and exit criteria

| Phase | Work | Exit criteria |
| --- | --- | --- |
| 0 · Kickoff | Confirm the proposed MVP and supporting tools for Next.js, assign owners, define browser support and launch language, and request campus data access. | Lead records scope and authorizes implementation separately. Roles, governance, and an initial backlog are assigned. |
| 1 · Foundation | Pin runtime and dependency versions, set up Git and CI, establish the Next.js App Router and TypeScript project structure, define schema and digest test vectors, and model synthetic test data. | All five can run the documented local workflow. CI builds the Next.js production bundle and runs tests against PostgreSQL. Registry scoping, candidate schema, and fixtures are reviewed. |
| 2 · Synthetic end-to-end slice | Implement public browsing, map and fallback, search and details, and validation and publication. Exercise rollback, withdrawal, and a second university in staging. | Feature acceptance checks pass with synthetic data. Concurrent publication and cross-campus boundaries are covered. |
| 3 · JiT pilot | Complete the approved launch inventory, run the geographic review, choose the basemap configuration, and demonstrate operability. | The steward approves the exact artifact. Representative locations are checked against the evidence. All release checks pass with the proposed production configuration. |
| 4 · Launch and handover | Publish through the restricted workflow, smoke test JiT, and confirm the incident and data correction contacts. | Technical lead records the go-live decision, operator records the live release, and both know how to recover service or withdraw the data. |

After Abdisa lands the shared types, Edom, Yanet, and Mekdes can start their features with synthetic inputs while Salahadin works on the database. Edom integrates a single end-to-end fictional campus before the team rehearses a second university. The [team assignments](08-team-assignments.md) and [backlog](09-task-backlog.md) define the handoffs and ticket order. JiT launch depends on a steward-approved verified release.

## Open decisions

| Decision | Owner | Needed by |
| --- | --- | --- |
| Approve or amend MVP scope, especially directions, languages, and browser support | Technical lead with project stakeholders | Kickoff |
| Confirm technology familiarity, pin compatible Next.js, React, TypeScript, Node.js, PostgreSQL, and Leaflet releases, and document npm, migration, testing, and operator commands | Technical lead | Foundation |
| Decide hosting, domain, backups, staging isolation, credential roles, and artifact retention | Delivery lead | Before pilot |
| Confirm steward, launch coverage, evidence sources, basemap decision, and contact path | Delivery lead and campus steward | Before pilot approval |
| Confirm performance and recovery targets against hosting cost and service expectations | Technical and delivery leads | Before staging verification |

## Risks and dependencies

| Risk or dependency | Impact | Response and owner |
| --- | --- | --- |
| Delayed JiT steward access or evidence | JiT launch blocked | Delivery lead starts outreach early and keeps the engineering pilot synthetic until data is cleared. |
| Wrong coordinate order, outdated pin, or sensitive place | Visitors misdirected or restricted geography exposed | Steward checks representative sites and all submitted records against evidence. Operator validates longitude and latitude order, reviews diffs, and can revoke a release. |
| Misconfigured production environment or campus scoping | Sample or unrelated data exposed | Technical lead enforces environment and scope at read and write boundaries. CI exercises same-slug fixtures across universities and campuses. |
| Unapproved, slow, or unavailable map tiles | Map background missing or provider terms breached | Delivery lead gates external imagery on documented approval. The browser keeps the directory and overlay usable when imagery fails. |
| Beginner onboarding and review bottleneck | Slow integration and divergent patterns | Technical lead pairs on the first end-to-end change. Keep PRs narrow and invest in reproducible setup and focused reviews. |
| Next.js caching or a misplaced client boundary | Stale campus data or disclosure of server-only values | Technical lead reviews caching and public map props and checks the production build for fresh reads after publication and withdrawal. |
| Snapshot growth or dataset churn | Slower requests or larger artifacts | Technical lead measures on near-limit fixtures, enforces caps, and revisits storage only when measured workloads justify it. |
| Bad migration, concurrent publish, or backup gaps | Data loss or extended interruption | Delivery lead rehearses restore and release rollback. Schema changes must accommodate the current and previous app versions during rollout. Serialize updates per campus. |
| Hosting, institutional approval, or source terms unresolved | Launch date slips | Delivery lead tracks decisions, owners, and cost before scheduling launch. |
