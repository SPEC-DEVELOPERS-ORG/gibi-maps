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
  app.use((_req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    next();
  });
  app.use(cors({ origin: [...corsOrigins], methods: ["GET"] }));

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

  const onError: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
    // Express marks client mistakes, such as malformed URL encoding, with a 4xx
    // status. Those are not server faults, so do not log or report them as 500.
    const status = err instanceof Error && "status" in err ? err.status : undefined;
    if (typeof status === "number" && status >= 400 && status < 500) {
      res
        .status(status)
        .json({ error: { code: "bad_request", message: "Bad request" } } satisfies ApiError);
      return;
    }
    // Log the error server-side; never send stack traces or internals.
    console.error(err);
    res
      .status(500)
      .json({ error: { code: "internal", message: "Something went wrong" } } satisfies ApiError);
  };
  app.use(onError);

  return app;
}
