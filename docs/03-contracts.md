# 03 · Web and data contracts

> **Paths in this document predate the current layout.** Ownership and acceptance criteria still apply. Use the [path map](08-team-assignments.md#where-planned-paths-live-now) to find where each planned file goes.

These are proposed implementation contracts for the requirements and architecture. App Router pages render the public HTML. The map component receives public props derived from the same release and results as the accompanying text and list. The health check uses a Route Handler.

## Public routes

| Request | Response |
| --- | --- |
| `GET /` | `200` directory of universities and their published campuses. Includes a clear empty state if no campus has a live release. |
| `GET /universities/{universitySlug}/campuses/{campusSlug}` | `200` campus title, search controls, filtered place list, and corresponding map data. Invalid search values in a published scope render a `200` page with a validation message, no result list or markers, and controls to correct or reset the filters. `404` if the campus scope is unresolved or unpublished. |
| `GET /universities/{universitySlug}/campuses/{campusSlug}/places/{placeSlug}` | `200` detail with the same scoped release's approved place fields and marker. `404` if the campus or place cannot be resolved in the live release. |
| `GET /healthz` | `200` when app and database read access are ready, `503` otherwise. Returns no internal identifiers or diagnostics. |

Lookup resolves both campus scope and its current release in one database read. A place slug is resolved only within that release. Apply the same public eligibility filter to home discovery and direct route resolution. In production a public release must be live and `VERIFIED`. Resolve campus and place existence in the server render before flushing any page shell, and use App Router's not-found response for missing scope or place. An unpublished campus returns `404` before search parameters are validated. Keep Cache Components and early streaming fallbacks out of status-critical routes at launch so an HTTP `404` can still be sent. Public error states expose no draft or private evidence metadata. [Next.js streaming status codes](https://nextjs.org/docs/app/api-reference/file-conventions/loading#status-codes)

Campus search accepts `q` and `category`. Each listed parameter may occur once. Trim outer whitespace from `q`, cap it at 100 Unicode code points after trimming, and apply Unicode case folding to the query and each name and alias. Empty or omitted `q` matches every name. Empty or omitted `category` selects every category. A nonempty `category` must match an exact category key in that campus release. Apply both filters together, then sort by case-folded display name and place slug. Use the same ordered records for the text list and embedded map data. Ignore unrecognized parameter names. Empty valid results return `200` with a reset link. Do not send queries to the basemap provider or include them in application access logs.

## Persistent data

| Record | Fields and invariants |
| --- | --- |
| University | Internal ID, globally unique public slug, and steward-approved display name. |
| Campus | Internal ID, university ID, campus slug unique within its university, and nullable live release ID. Its university association and slug are stable. The public name and viewport come from the live release. |
| Campus release | Internal release ID, campus ID, schema version, data class, canonical public snapshot, artifact digest, and creation time. A successful publication makes the content immutable. Uniqueness on `(campus_id, artifact_digest)` allows safe exact-artifact retries. |
| Steward approval | Campus ID via the release, reviewer identity and authority, approval time, digest of the approved artifact, and restricted evidence reference. The approval is recorded with a successful publication. Review material may exist in restricted storage before publication. |
| Publication event | Campus ID, previous and new release IDs where applicable, action, operator identity, timestamp, and reason. A release declared ineligible has a permanent revocation event, with the affected release ID recorded explicitly. |

Use simple internal primary keys. Add a database constraint requiring the campus's live pointer pair `(campus_id, live_release_id)` to reference the unique pair on the release. Apply equivalent same-campus constraints to audit release references. Use lowercase ASCII slugs containing letters, digits, and single internal hyphens. University and campus slug changes require a separate migration decision. Place slugs are unique within each snapshot and reserved to the same real-world identity across that campus's release history. The publication validator compares release history using an opaque stable `placeId` and rejects reusing an old slug for a different place or changing an existing place's slug. A restored place uses its existing identity and slug.

## Candidate and browser representations

The candidate contains a campus identity, a schema version, a data class (`SAMPLE` or `VERIFIED`), a public snapshot, and a restricted evidence manifest. The steward approval is a separate record identifying the entire candidate by digest. The data class is a claim until independently reviewed. For version 1, hash a canonical UTF-8 JSON representation of the candidate excluding the detached approval. The validator emits the exact canonical bytes the steward approves. Use deterministic key ordering, compact encoding, and decimal normalization with documented test vectors during the foundation phase. The publish command recomputes the digest using the same serializer and checks the detached approval against it.

The public snapshot holds the campus display name, viewport, category dictionary, and place records. Each place contains an opaque stable `placeId`, public slug, display name, category key, optional plain-text description, optional search aliases, and a GeoJSON Point. Category labels and all public text are steward-approved. The campus viewport is `[west, south, east, north]` with ordered bounds. For this MVP reject antimeridian-crossing viewports. Point coordinates are finite WGS 84 `[longitude, latitude]` decimal degrees, with longitude in `[-180, 180]`, latitude in `[-90, 90]`, and every point inside the viewport. Review must also validate the imagery or map projection constraints of any enabled basemap. Require at least one public place per published campus. [GeoJSON RFC 7946](https://www.rfc-editor.org/rfc/rfc7946.html)

The Server Component passes a GeoJSON FeatureCollection with only the displayed places and the campus viewport as serializable props to the map Client Component. Allowlisted feature properties are slug, name, category label, and server-built same-origin detail URL. The public page renders descriptions on detail views. Keep aliases available for server-side search. Exclude candidate evidence, approver and operator identities, internal identifiers, and private source material from both HTML and React Server Component payloads. Load Leaflet after the browser mounts the map and render marker labels as text.

## Publication transaction

Validate format, environment eligibility, and approval before taking the campus lock. Inside one transaction, lock the campus row. For a plain publish retry, return a no-op if the same approved digest is already live. Otherwise recheck the expected current release ID, target eligibility, and place identity continuity for new candidates. Save release and approval records as needed, move the live pointer, and append audit events. A stale request fails and requires the operator to inspect current state before retrying. Reusing a previously published candidate that is no longer live uses explicit rollback with eligibility checks. Revocation of a live release happens in the same transaction as replacement, eligible rollback, or withdrawal. A request that has already read the live pointer may finish on its captured snapshot. Reads of the pointer after commit use the new value.

## Operator command responsibilities

| Operation | Required inputs and outcome |
| --- | --- |
| Register university or campus | Approved identity, display metadata where required, and the immutable slug in its scope. A campus starts with an empty live pointer. |
| Validate candidate | Campus identity and candidate artifact. Reports errors and changes against the current release, and emits canonical bytes and digest on success. Performs no writes. |
| Publish candidate | Campus identity, approved artifact and detached approval, expected live release ID or explicit empty state, and reason. Returns the new release ID or a confirmed no-op. |
| Roll back or withdraw | Campus identity, expected live release ID, reason, eligibility reconfirmation and target release ID for a rollback, and any release being revoked. Returns the new live release ID or the withdrawn state. |

State-changing commands derive the actor from authenticated operator execution. Record failure diagnostics without including secrets or evidence contents. Keep the final command names and invocation examples with the foundation setup guide.
