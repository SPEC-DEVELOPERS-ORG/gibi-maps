import type { CampusResponse, UniversityListResponse } from "./campus-types.ts";

/** The API answered 404: the scope is unknown, unpublished, or withdrawn. */
export class ApiNotFoundError extends Error {
  constructor() {
    super("Not found");
    this.name = "ApiNotFoundError";
  }
}

export interface ApiClient {
  listUniversities(signal?: AbortSignal): Promise<UniversityListResponse>;
  getCampus(universitySlug: string, campusSlug: string, signal?: AbortSignal): Promise<CampusResponse>;
  health(signal?: AbortSignal): Promise<{ status: string }>;
}

/**
 * Typed client for the shared backend. `baseUrl` comes from each app's
 * `VITE_API_URL`, so frontend and dashboard always talk to the same API.
 */
export function createApiClient(baseUrl: string | undefined): ApiClient {
  if (!baseUrl) {
    throw new Error("VITE_API_URL is not set. Copy .env.example to .env.local.");
  }
  const root = baseUrl.replace(/\/+$/, "");

  async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
    const res = await fetch(`${root}${path}`, { signal, headers: { Accept: "application/json" } });
    if (res.status === 404) throw new ApiNotFoundError();
    if (!res.ok) throw new Error(`API request failed with status ${res.status}`);
    return (await res.json()) as T;
  }

  return {
    listUniversities: (signal) => get("/api/universities", signal),
    getCampus: (universitySlug, campusSlug, signal) =>
      get(
        `/api/universities/${encodeURIComponent(universitySlug)}/campuses/${encodeURIComponent(campusSlug)}`,
        signal,
      ),
    health: (signal) => get("/healthz", signal),
  };
}
