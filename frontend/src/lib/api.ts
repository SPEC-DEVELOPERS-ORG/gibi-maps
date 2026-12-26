import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ApiNotFoundError, campusPath, createApiClient } from "@gibi-maps/shared";
import { backendHeaders } from "@/lib/backend.ts";

/*
 * proxy.ts has already checked that these requests should succeed. The backend
 * can still change before the page loads its data, so nothing here throws or
 * calls notFound(): both leave visitors without JavaScript with a blank page.
 * `cache` shares one request between a page and its metadata.
 */

const api = () => createApiClient(process.env.API_URL, { headers: backendHeaders() });

/** Published universities, or `null` when the backend cannot be reached. */
export const listUniversities = cache(async () => {
  try {
    return (await api().listUniversities()).universities;
  } catch (error) {
    console.error(error);
    return null;
  }
});

/** A published campus, or `null` when the backend cannot be reached. */
export const getCampus = cache(async (universitySlug: string, campusSlug: string) => {
  try {
    return await api().getCampus(universitySlug, campusSlug);
  } catch (error) {
    if (!(error instanceof ApiNotFoundError)) {
      console.error(error);
      return null;
    }
  }
  // Withdrawn since the check. Asking again lets proxy.ts send the 404 page.
  redirect(campusPath(universitySlug, campusSlug));
});
