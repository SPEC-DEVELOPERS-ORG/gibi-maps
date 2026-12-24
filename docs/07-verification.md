# 07 · Verification and release

> **Paths in this document predate the current layout.** Ownership and acceptance criteria still apply. Use the [path map](08-team-assignments.md#where-planned-paths-live-now) to find where each planned file goes.

## Requirements coverage

| ID | Check | Evidence to keep |
| --- | --- | --- |
| FR-01 | Test empty, published, unknown, and unpublished directories and direct campus URLs. Verify same campus slug under two university slugs is independent. | Route integration results |
| FR-02 | Compare list entries and rendered markers, exercise accessible marker names and detail links, verify initial viewport, then block imagery and disable JavaScript in separate runs. | Browser results and fallback notes |
| FR-03 | Check case folding, whitespace, aliases, AND filtering, no matches, and reset. Check that invalid query length, repeated parameters, and unknown category return the accessible validation state with HTTP 200. Compare text and map results. | Search and browser test results |
| FR-04 | Open, copy, and reload a place URL. Correct its title and position with the same slug. Check missing, removed, and wrong-scope places return 404. | Scoped route and publication results |
| FR-05 | Dry-run valid and invalid candidates, including missing evidence, wrong scope, invalid coordinates, caps, and duplicate identifiers. At publish time, reject missing approval, altered artifacts, and environment mismatch. Simulate a failed transaction and simultaneous publishes of different candidates with the same expected live release. Verify one writer prevails and partial data is invisible. | Validation and database transaction results |
| FR-06 | Publish a correction, roll back to an eligible release, revoke an invalid release, and withdraw a campus when none is eligible. Verify audit fields, stale-command handling, and exact-artifact retry. Check home, campus, and place visibility with fresh requests and normal link navigation against the Next.js production build. Verify `no-store` and actual HTTP 404 responses for withdrawn URLs. | Operator rehearsal log and route results |
| NFR-01 | Use two fictional universities and two campuses within one of them. Reuse slugs across permissible scopes. Assert database constraints reject a mismatched live pointer. Verify that production-mode HTML and serialized React Server Component payloads exclude sample and unpublished data and private metadata. | Isolation and publication integration results |
| NFR-02 | Review focus, keyboard access, labels, contrast, screen-reader text, page reflow at 320 CSS px, and all empty and error states. Use automated accessibility checks and manual review of applicable WCAG 2.2 AA criteria. | Accessibility findings and resolutions |
| NFR-03 | Validate release ceilings of 500 places and 512 KiB of canonical public snapshot data. Run the staging performance check below. | Fixture measurements and timings |
| NFR-04 | Verify HTTPS, secrets, minimal access, log redaction, safe text rendering, and backup restore. Inspect browser requests for device-location, tracking, and unintended third-party calls. | Security review and timed restore record |
| NFR-05 | Add and publish a second fictional university and another fictional campus under the first through registry and publication commands. Check discovery and scoping without a code or schema change. | Multi-campus onboarding rehearsal |

Test new migrations against an empty database and a previous-release database. Run unit checks for validation and search rules, integration checks with PostgreSQL for isolation and transactional changes, and a small browser suite for navigation and map fallback. Use fictional data in repeatable tests. Review real geography against the steward's evidence rather than synthetic acceptance results.

## Performance and recovery targets

On staging, use the Next.js production build and a published campus with close to 500 places and a snapshot close to 512 KiB. Warm with 20 requests, then send at least 200 successful requests to the full unfiltered campus page with up to five concurrent clients. Measure server-side request time including the database read and React server rendering. Record environment and fixture size. Aim for p95 at or below 500 ms with no unexpected errors and record the result against the agreed target before launch. Assess imagery loading and usability separately with a constrained mobile connection.

Proposed launch recovery objectives are a maximum 24-hour data loss window and a maximum four-hour service restoration time. Verify that backups include the registry, releases, approvals, and audit history. Store the approved source artifacts and evidence separately with equivalent recovery coverage. Rehearse restoration to an isolated environment. Confirm the live pointer, eligibility, and audit history against the retained release records before serving restored data. Use a publication rollback for a dataset error, an application rollback for faulty code, and a backup restore for database loss.

## Go-live checks

1. The technical lead confirms scope and acceptance, resolves launch-blocking issues, and signs off on staging checks, access, backups, and a tested recovery plan.
2. The steward approves the exact verified JiT artifact and confirms local names, release coverage, pin positions, public visibility, and source rights. If using imagery, the delivery lead confirms attribution, privacy review, and provider terms. If imagery is disabled, review the overlay and directory experience with the steward.
3. The operator confirms the previous live release ID or an empty first deployment, validates the candidate, and publishes it through the restricted workflow. Record the release and approval IDs and the result of public smoke checks for directory, campus map, search, and selected place links.
4. The operator monitors availability and application errors after launch and records the live release and who handles data corrections. For an incident, capture the scope, decide whether it is a data, app, or database issue, apply the corresponding recovery action, and recheck public URLs and audit history.
