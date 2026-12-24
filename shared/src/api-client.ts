import type { CampusResponse, UniversityListResponse } from "./campus-types.ts";

/** The API answered 404: the scope is unknown, unpublished, or withdrawn. */
export class ApiNotFoundError extends Error {
  constructor() {
    super("Not found");
    this.name = "ApiNotFoundError";
  }
}

/** Carries the secret that identifies the frontend server to the backend. */
export const FRONTEND_KEY_HEADER = "x-frontend-key";

/** Give up on a silent server so the visitor gets an error page and a retry. */
const DEFAULT_TIMEOUT_MS = 10_000;

export interface ApiClient {
  listUniversities(signal?: AbortSignal): Promise<UniversityListResponse>;
  getCampus(universitySlug: string, campusSlug: string, signal?: AbortSignal): Promise<CampusResponse>;
  health(signal?: AbortSignal): Promise<{ status: string }>;
}

/**
 * Typed client for the shared backend. `baseUrl` comes from each app's
 * environment, so frontend and dashboard always talk to the same API.
 */
export function createApiClient(
  baseUrl: string | undefined,
  { timeoutMs = DEFAULT_TIMEOUT_MS, headers = {} }: { timeoutMs?: number; headers?: Record<string, string> } = {},
): ApiClient {
  if (!baseUrl) {
    throw new Error("The API URL is not set. See the .env.example file of this app.");
  }
  const root = baseUrl.replace(/\/+$/, "");

  async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
    const timeout = AbortSignal.timeout(timeoutMs);
    const res = await fetch(`${root}${path}`, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: { Accept: "application/json", ...headers },
    });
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
