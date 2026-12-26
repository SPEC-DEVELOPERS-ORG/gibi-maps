import { Router } from "express";
import {
  isValidSlug,
  type ApiError,
  type CampusResponse,
  type PlaceResponse,
  type UniversityListResponse,
} from "@gibi-maps/shared";
import type { CampusRepository } from "../data/campus-repository.ts";

const notFound = (what: string): ApiError => ({ error: { code: "not_found", message: `${what} not found` } });

/** Public, read-only routes. No accounts, no visitor tracking (NFR-04). */
export function publicRoutes(repository: CampusRepository): Router {
  const router = Router();

  // Malformed slugs can never match, so do not bother the database with them.
  const findCampus = async (universitySlug: string, campusSlug: string) =>
    isValidSlug(universitySlug) && isValidSlug(campusSlug)
      ? repository.findPublishedCampus(universitySlug, campusSlug)
      : null;

  router.get("/universities", async (_req, res) => {
    const universities = await repository.listPublishedUniversities();
    res.json({ universities } satisfies UniversityListResponse);
  });

  router.get("/universities/:universitySlug/campuses/:campusSlug", async (req, res) => {
    const { universitySlug, campusSlug } = req.params;
    const campus = await findCampus(universitySlug, campusSlug);
    if (!campus) {
      res.status(404).json(notFound("Campus"));
      return;
    }
    res.json(campus satisfies CampusResponse);
  });

  router.get("/universities/:universitySlug/campuses/:campusSlug/places/:placeSlug", async (req, res) => {
    const { universitySlug, campusSlug, placeSlug } = req.params;
    // Search only inside the campus's live release, so a place with the same
    // slug on another campus can never be returned.
    const data = await findCampus(universitySlug, campusSlug);
    const place = data?.places.find(({ slug }) => slug === placeSlug);
    const category = data?.categories.find(({ key }) => key === place?.categoryKey);
    if (!data || !place || !category) {
      res.status(404).json(notFound("Place"));
      return;
    }
    const { university, campus, viewport } = data;
    res.json({ university, campus, viewport, place, category } satisfies PlaceResponse);
  });

  return router;
}
