# 01 · Product requirements

## Basis and status

The founding brief establishes a multi-university platform, JiT as the first deployment, a five-person team with three beginner developers, and the requirement to keep verified geography separate from development samples. The feature and quality requirements below define the proposed MVP for the project lead to confirm at kickoff.

## People and intended outcome

| User | Job to complete |
| --- | --- |
| Student, staff member, or visitor | Choose the right campus and find a place by name or category on a phone or desktop. |
| Campus data steward | Check place names, locations, and public visibility, and approve a campus dataset for release. |
| Release operator | Validate and publish an approved release, see what is live, and recover from a bad update. |

The proposed first release supports public campus discovery, map and directory browsing, place search and details, and an operator-led publication workflow. Indoor maps, pathfinding and turn-by-turn directions, live location, offline map packs, public submissions, public accounts, and a self-service editing portal are deferred. The lead can revisit these based on launch needs and verified data availability.

## Accounts and access

Decided December 2026. This replaces the deferral of public accounts above. Sign-in is not built yet.

| Who | Sign-in | Access |
| --- | --- | --- |
| Visitors and students | Never required | Every public campus page, search, and map in `frontend/` |
| Students who choose to sign in | Optional | The same public pages. What an account adds is still to be decided, and no public feature may depend on it. |
| Staff | Required | `dashboard/`, limited by role and enforced by `backend/` |

## MVP features and acceptance criteria

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-01 | Browse universities and campuses | Given one or more published campuses, the home page lists only universities with a published campus and links each campus by its university and campus slugs. An empty directory explains that no campuses are available. Unknown and unpublished scopes return 404. |
| FR-02 | Browse a campus map and directory | Opening a published campus shows its release's public places in a textual list and on a map. The initial map fits its approved viewport. Each entry opens the corresponding place detail. Place markers have accessible names. With imagery unavailable the overlays remain usable, and with scripting disabled the directory and detail links work. |
| FR-03 | Search and filter within a campus | Submitting a name query or a category returns only matches from the requested campus and release. Name and alias matching is case-insensitive, ignores outer whitespace, and uses substring matching. Name and category combine with AND. The map reflects the same filtered results when scripting is available. A zero-result view offers a reset. Invalid filter values show an accessible validation message and let the visitor correct or reset the filters. |
| FR-04 | Open and share a place | A direct place URL renders the approved place name, category, and any approved description, with a campus link and map marker when scripting is available. Unknown, withdrawn, or other-campus place slugs return 404. A published correction preserves the URL for the same place. |
| FR-05 | Prepare and publish a campus release | The operator can validate a candidate for one campus, obtain steward approval for that exact revision, and publish it atomically. Invalid records, missing evidence, sample data, absent approval, altered artifacts, and mismatched campus identities block publication. The prior release remains live after any failed publication. |
| FR-06 | Correct, roll back, or withdraw a release | The operator can publish an approved correction, roll back to an eligible prior release, or withdraw a campus if no eligible release exists. Each change records the actor, reason, time, and previous and new release IDs. Withdrawn campuses and places disappear from public navigation and resolvable detail URLs. |

## Quality requirements

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| NFR-01 | Campus isolation and verified-only production | Automated tests with two synthetic universities and two campuses under one university show that reused slugs cannot expose results from another scope. Candidate releases, evidence, and synthetic data cannot appear in production public responses. |
| NFR-02 | Accessible mobile-first browsing | The home, campus, and place pages are usable with keyboard only and at 320 CSS px without page-level horizontal scrolling. Visible focus, descriptive links, labeled filters, perceivable errors, and equivalent text content are checked against the proposed WCAG 2.2 AA target. [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
| NFR-03 | Bounded initial performance | Initial engineering budget is at most 500 places and 512 KiB of the canonical public snapshot per campus release. On staging with near-limit data, the campus page reaches p95 server response time of 500 ms or less under the agreed test described in the verification plan. Imagery loads independently of the directory. |
| NFR-04 | Secure operation and recoverability | Public reads require no accounts, request no device location, and collect no visitor profile. HTTPS, restricted operator access, secrets handling, and sanitized logs are checked before launch. Staging demonstrates recovery within the proposed recovery objectives in the verification plan. |
| NFR-05 | Add a university or campus through data | Onboarding a second fictional university and an additional fictional campus under the first uses existing data and release workflows with no application code or schema change. Navigation and public lookup remain correctly scoped. |

The verification plan maps every ID to a test or release check. Geographic release approval is separate from acceptance of product behavior. [Verification and release](07-verification.md)
