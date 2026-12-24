import { Router } from "express";
import {
  isValidSlug,
  type ApiError,
  type CampusResponse,
  type UniversityListResponse,
} from "@gibi-maps/shared";
import type { CampusRepository } from "../data/campus-repository.ts";

const notFound: ApiError = { error: { code: "not_found", message: "Campus not found" } };

/** Public, read-only routes. No accounts, no visitor tracking (NFR-04). */
export function publicRoutes(repository: CampusRepository): Router {
  const router = Router();

  router.get("/universities", async (_req, res) => {
    const universities = await repository.listPublishedUniversities();
    res.json({ universities } satisfies UniversityListResponse);
  });

  router.get("/universities/:universitySlug/campuses/:campusSlug", async (req, res) => {
    const { universitySlug, campusSlug } = req.params;
    // Malformed slugs can never match, so treat them as unknown scopes.
    if (!isValidSlug(universitySlug) || !isValidSlug(campusSlug)) {
      res.status(404).json(notFound);
      return;
    }
    const campus = await repository.findPublishedCampus(universitySlug, campusSlug);
    if (!campus) {
      res.status(404).json(notFound);
      return;
    }
    res.json(campus satisfies CampusResponse);
  });

  return router;
}
