import type {
  CampusResponse,
  CampusSnapshot,
  DataClass,
  UniversitySummary,
} from "@gibi-maps/shared";

/**
 * Read access to published campus data. Routes depend on this interface only,
 * so GM-02 can swap the in-memory implementation for PostgreSQL without
 * touching them.
 */
export interface CampusRepository {
  listPublishedUniversities(): Promise<UniversitySummary[]>;
  /** Resolves university and campus together. `null` when unknown or unpublished. */
  findPublishedCampus(universitySlug: string, campusSlug: string): Promise<CampusResponse | null>;
}

/** One live release, as the in-memory repository holds it. */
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

export function createInMemoryRepository(
  releases: readonly LiveRelease[],
  { allowSample }: RepositoryOptions,
): CampusRepository {
  const visible = releases.filter((release) => allowSample || release.dataClass === "VERIFIED");

  return {
    async listPublishedUniversities() {
      const bySlug = new Map<string, { name: string; campuses: { slug: string; name: string }[] }>();
      for (const release of visible) {
        const entry = bySlug.get(release.universitySlug) ?? { name: release.universityName, campuses: [] };
        entry.campuses.push({ slug: release.campusSlug, name: release.snapshot.campusName });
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
      if (!release) return null;

      const { campusName, viewport, categories, places } = release.snapshot;
      return {
        university: { slug: release.universitySlug, name: release.universityName },
        campus: { slug: release.campusSlug, name: campusName },
        dataClass: release.dataClass,
        viewport,
        categories,
        // Aliases stay server-side; they are only used for search.
        places: places.map(({ aliases: _aliases, ...place }) => place),
      };
    },
  };
}
