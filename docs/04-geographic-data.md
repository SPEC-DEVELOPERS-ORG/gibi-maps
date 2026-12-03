# 04 · Geographic data and publication

## Data classes

| Class or status | Meaning | Allowed use |
| --- | --- | --- |
| `SAMPLE` | Synthetic geometry, fictional names, and fabricated feature descriptions. | Local development, automated tests, and visibly labeled staging. Use fictional campus names and coordinates away from the JiT area. |
| `VERIFIED` | Geography and public-facing content with acceptable evidence and an authorized steward's approval for the exact candidate digest. | Eligible for production after validation and operator publication. |
| TBD | A fact, permission, or required decision is unknown. | Track privately in the JiT data register. Resolve it before publishing any affected record or release. Omit unknown optional fields. |

“Candidate,” “live,” “superseded,” and “revoked” describe a release's workflow state. Validation alone establishes structure and consistency. A campus steward establishes factual accuracy and permission to publish. Isolate sample fixtures by database and refuse `SAMPLE` in production publication and production public reads. Label local and sample staging surfaces **Sample data**. For synthetic workflow rehearsals, a teammate plays the steward role using explicitly synthetic approvals. Keep real previews access-controlled and distinguish them from live releases.

## JiT discovery register

Jimma Institute of Technology is identified in the request as the first deployment. This package asserts no coordinates, place names, routes, boundaries, or entrances for JiT.

| Item | Status | Evidence or decision needed |
| --- | --- | --- |
| Official university/campus naming, association, and public slugs | TBD | Confirm the official public names and campus grouping with the institutional contact, then assign stable slugs. |
| Campus count, launch area, and display viewport | TBD | Confirm which campus or sites are in scope and review a proposed viewport. A display viewport does not establish a legal boundary. |
| Place inventory, names, categories, and coordinates | TBD | Obtain an authorized inventory, confirm public visibility, and validate each pin and publishable label. |
| Entrances, access restrictions, descriptions, and aliases | TBD | Confirm only details the steward wants published. MVP treats approved entrances as ordinary places when included. |
| Responsible steward, approval delegate, and refresh interval | TBD | Obtain named ownership and agree a review cadence and incident contact. |
| Basemap and source rights, attribution, and accuracy tolerance | TBD | Assess source terms, permissible reuse, display attribution, and what coordinate precision is acceptable for real visitors. |
| Language and local usability needs | TBD | Confirm launch language, naming conventions, and whether visitors need additional languages at launch. |

## Evidence and collection

For each campus viewport and each place, record an evidence ID, type and location of source, date checked, person who checked it, reuse or publication permission, and verification notes. Capture method and accuracy or uncertainty for coordinates. Record evidence for naming and public visibility when it differs from geometry evidence. Include category labels and public descriptions in the steward's review. Use authorized institutional materials, site checks by authorized participants, or sources with compatible terms. Resolve disagreements with the steward and withhold ambiguous content until resolved. Keep evidence in restricted storage and share references through the candidate manifest. Do not copy personal or sensitive material into public descriptions, logs, or fixtures.

## Release workflow

1. **Prepare.** The data liaison assigns the existing campus identity and stable place IDs, gathers evidence, and prepares a complete replacement candidate. New university registry metadata requires steward approval before registering it. A registry entry remains undiscoverable until a campus has a live release.
2. **Validate.** The operator runs the dry-run command. It validates schema, known data class, campus identity, category references, stable identifiers, public fields, geometry ranges and viewport, evidence coverage for `VERIFIED`, and size budgets. Compare the candidate with the current release and show additions, removals, moved pins, and display changes to the reviewers.
3. **Review.** The campus steward verifies provenance, real-world position, visibility, naming, and applicable source terms. Preview the same candidate in approved restricted staging if available. Capture approval or rejection with the campus identity, exact artifact digest, author, and time through an institutional channel the operator can authenticate. Flagged revisions require an edit, revalidation, and new approval before release.
4. **Publish.** A named release operator distinct from the steward runs the production command with the immutable approved candidate, its detached approval, and expected live release ID. Verify directory, filters, and representative place URLs after the transaction. Record the released ID and retain the artifact and approval privately according to the agreed retention period.
5. **Correct.** Route issues to the steward or release operator. Prepare a verified replacement for routine corrections. For a significant accuracy or exposure issue, revoke the affected release and replace it with a verified candidate, move to a prior approved and still eligible release, or withdraw the campus. The steward reconfirms that a rollback candidate remains appropriate for public display. Record the reason and verify public behavior after the action.

The proposed design does not publish incomplete records. Required geography, pending rights, and unresolved issues that would make any displayed result misleading are launch blockers for the affected geography. [Verification and release](07-verification.md)
