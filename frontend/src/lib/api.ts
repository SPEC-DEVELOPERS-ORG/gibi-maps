import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ApiNotFoundError, createApiClient, isValidSlug } from "@gibi-maps/shared";

const api = () => createApiClient(process.env.API_URL);

export const listUniversities = async () => (await api().listUniversities()).universities;

/**
 * Loads a published campus, or renders the 404 page. `cache` shares one request
 * between a page and its metadata, so both always show the same release.
 */
export const getCampus = cache(async (universitySlug: string, campusSlug: string) => {
  if (!isValidSlug(universitySlug) || !isValidSlug(campusSlug)) notFound();
  try {
    return await api().getCampus(universitySlug, campusSlug);
  } catch (error) {
    if (error instanceof ApiNotFoundError) notFound();
    throw error;
  }
});
