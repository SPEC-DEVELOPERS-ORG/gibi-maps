/**
 * Public campus and place types shared by backend, frontend, and dashboard.
 *
 * These mirror the public snapshot in docs/03-contracts.md and describe only
 * data that may be sent to a browser: no internal IDs, evidence, approvals,
 * or operator identities. Changes need the technical lead's approval.
 */
/** Data class of a release. Only `VERIFIED` may be served in production. */
export type DataClass = "SAMPLE" | "VERIFIED";

/** WGS 84 `[longitude, latitude]` in decimal degrees. Longitude comes first. */
export type LngLat = readonly [longitude: number, latitude: number];

/**
 * Campus display viewport as `[west, south, east, north]`.
 * Bounds are ordered (west < east, south < north); antimeridian-crossing
 * viewports are rejected for the MVP.
 */
export type Viewport = readonly [west: number, south: number, east: number, north: number];

/** GeoJSON Point geometry (RFC 7946). */
export interface PointGeometry {
  readonly type: "Point";
  readonly coordinates: LngLat;
}

/** Steward-approved category, keyed by a release-scoped category key. */
export interface Category {
  readonly key: string;
  readonly label: string;
}

/** One place in a public campus snapshot. */
export interface Place {
  /** Opaque identity, stable across this campus's release history. */
  readonly placeId: string;
  /** Public URL slug, unique within the snapshot. */
  readonly slug: string;
  readonly name: string;
  readonly categoryKey: string;
  /** Plain text, rendered only on the place detail page. */
  readonly description?: string;
  /** Extra names matched by server-side search. Never sent to the map. */
  readonly aliases?: readonly string[];
  readonly geometry: PointGeometry;
}

/** The public snapshot stored in one immutable campus release. */
export interface CampusSnapshot {
  readonly campusName: string;
  readonly viewport: Viewport;
  readonly categories: readonly Category[];
  readonly places: readonly Place[];
}

/** A university and its published campuses, as listed on the home page. */
export interface UniversitySummary {
  readonly slug: string;
  readonly name: string;
  readonly campuses: readonly CampusSummary[];
}

export interface CampusSummary {
  readonly slug: string;
  readonly name: string;
  /** Lets every page that names a campus label SAMPLE data. */
  readonly dataClass: DataClass;
}

/**
 * A place as the public API returns it. `placeId` is for publication checks and
 * `aliases` for search, so both stay in the backend. Use `slug` to identify a
 * place within its campus.
 */
export type PublicPlace = Omit<Place, "placeId" | "aliases">;

/** `GET /api/universities` */
export interface UniversityListResponse {
  readonly universities: readonly UniversitySummary[];
}

/** `GET /api/universities/:universitySlug/campuses/:campusSlug` */
export interface CampusResponse {
  readonly university: { readonly slug: string; readonly name: string };
  readonly campus: CampusSummary;
  readonly viewport: Viewport;
  readonly categories: readonly Category[];
  readonly places: readonly PublicPlace[];
}

/** `GET /api/universities/:universitySlug/campuses/:campusSlug/places/:placeSlug` */
export interface PlaceResponse extends Pick<CampusResponse, "university" | "campus" | "viewport"> {
  readonly place: PublicPlace;
  readonly category: Category;
}

/** Error body for every non-2xx API response. Never carries internal details. */
export interface ApiError {
  readonly error: { readonly code: "not_found" | "bad_request" | "rate_limited" | "internal"; readonly message: string };
}

/** Allowlisted properties of a map feature passed to the Leaflet component. */
export interface MapFeatureProperties {
  readonly slug: string;
  readonly name: string;
  readonly categoryLabel: string;
  /** In-app path to the place detail page. */
  readonly href: string;
}

export interface MapFeature {
  readonly type: "Feature";
  readonly geometry: PointGeometry;
  readonly properties: MapFeatureProperties;
}

export interface MapFeatureCollection {
  readonly type: "FeatureCollection";
  readonly features: readonly MapFeature[];
}
