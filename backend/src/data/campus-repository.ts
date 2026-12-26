import type {
  CampusResponse,
  CampusSnapshot,
  CampusSummary,
  DataClass,
  Place,
  PublicPlace,
  UniversitySummary,
} from "@gibi-maps/shared";

/**
 * Read access to published campus data. Routes depend on this interface only,
 * so they work the same with PostgreSQL and with in-memory sample data.
 */
export interface CampusRepository {
  listPublishedUniversities(): Promise<UniversitySummary[]>;
  /** Resolves university and campus together. `null` when unknown or unpublished. */
  findPublishedCampus(universitySlug: string, campusSlug: string): Promise<CampusResponse | null>;
  /** Rejects when published data cannot be read. */
  checkReady(): Promise<void>;
}

/** One live release, as it is stored. */
export interface LiveRelease {
  readonly universitySlug: string;
  readonly universityName: string;
  readonly campusSlug: string;
  readonly dataClass: DataClass;
  readonly snapshot: CampusSnapshot;
}

export interface RepositoryOptions {
  /** `false` in production: SAMPLE releases are never served there. */
  readonly allowSample: boolean;
}

/**
 * Copies the public fields one by one. An allowlist, so a field added to the
 * stored record later stays private until someone deliberately exposes it.
 */
function toPublicPlace(place: Place): PublicPlace {
  const [longitude, latitude] = place.geometry.coordinates;
  return {
    slug: place.slug,
    name: place.name,
    categoryKey: place.categoryKey,
    ...(place.description === undefined ? {} : { description: place.description }),
    geometry: { type: "Point", coordinates: [longitude, latitude] },
  };
}

export function toCampusResponse(release: LiveRelease): CampusResponse {
  const { campusName, viewport, categories, places } = release.snapshot;
  const [west, south, east, north] = viewport;
  return {
    university: { slug: release.universitySlug, name: release.universityName },
    campus: { slug: release.campusSlug, name: campusName, dataClass: release.dataClass },
    viewport: [west, south, east, north],
    categories: categories.map(({ key, label }) => ({ key, label })),
    places: places.map(toPublicPlace),
  };
}

export function createInMemoryRepository(
  releases: readonly LiveRelease[],
  { allowSample }: RepositoryOptions,
): CampusRepository {
  const visible = releases.filter((release) => allowSample || release.dataClass === "VERIFIED");

  return {
    async listPublishedUniversities() {
      const bySlug = new Map<string, { name: string; campuses: CampusSummary[] }>();
      for (const release of visible) {
        const entry = bySlug.get(release.universitySlug) ?? { name: release.universityName, campuses: [] };
        entry.campuses.push({
          slug: release.campusSlug,
          name: release.snapshot.campusName,
          dataClass: release.dataClass,
        });
        bySlug.set(release.universitySlug, entry);
      }
      return [...bySlug]
        .map(([slug, { name, campuses }]) => ({
          slug,
          name,
          campuses: campuses.sort((a, b) => a.name.localeCompare(b.name)),
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
    },

    async findPublishedCampus(universitySlug, campusSlug) {
      const release = visible.find(
        (r) => r.universitySlug === universitySlug && r.campusSlug === campusSlug,
      );
      return release ? toCampusResponse(release) : null;
    },

    async checkReady() {},
  };
}
