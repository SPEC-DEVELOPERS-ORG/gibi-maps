import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import type { ApiError } from "@gibi-maps/shared";
import type { CampusRepository } from "./data/campus-repository.ts";
import { publicRoutes } from "./routes/public.ts";

export interface AppDeps {
  readonly repository: CampusRepository;
  readonly corsOrigins: readonly string[];
}

/** Builds the API. The single backend shared by `frontend/` and `dashboard/`. */
export function createApp({ repository, corsOrigins }: AppDeps) {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({ origin: [...corsOrigins], methods: ["GET"] }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/healthz", (_req, res) => {
    res.set("Cache-Control", "no-store").json({ status: "ok" });
  });

  // Live release data must never be cached, so publication, rollback, and
  // withdrawal show up on the next request.
  app.use("/api", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use("/api", publicRoutes(repository));

  app.use((_req, res) => {
    res.status(404).json({ error: { code: "not_found", message: "Not found" } } satisfies ApiError);
  });

  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    // Log the error server-side; never send stack traces or internals.
    console.error(err);
    res
      .status(500)
      .json({ error: { code: "internal", message: "Something went wrong" } } satisfies ApiError);
  };
  app.use(onError);

  return app;
}
