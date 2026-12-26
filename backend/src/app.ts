import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import type { ApiError } from "@gibi-maps/shared";
import swaggerUi from "swagger-ui-express";
import type { CampusRepository } from "./data/campus-repository.ts";
import { openapi } from "./openapi.ts";
import { publicRoutes } from "./routes/public.ts";
import { rateLimiter } from "./security.ts";

export interface AppDeps {
  readonly repository: CampusRepository;
  readonly corsOrigins: readonly string[];
  readonly trustProxyHops?: number;
  readonly frontendApiKey?: string | undefined;
  readonly requestsPerMinute?: number;
  /** Serve Swagger UI at `/docs` and the raw document at `/openapi.json`. */
  readonly docs?: boolean;
}

/** Builds the API. The single backend shared by `frontend/` and `dashboard/`. */
export function createApp({
  repository,
  corsOrigins,
  trustProxyHops = 0,
  frontendApiKey,
  requestsPerMinute = 100,
  docs = false,
}: AppDeps) {
  const app = express();
  app.set("trust proxy", trustProxyHops);
  app.use(helmet());
  app.use(cors({ origin: [...corsOrigins], methods: ["GET"] }));

  app.get("/healthz", async (_req, res) => {
    res.set("Cache-Control", "no-store");
    try {
      await repository.checkReady();
      res.json({ status: "ok" });
    } catch (error) {
      console.error(error);
      res.status(503).json({ status: "unavailable" });
    }
  });

  // After the health check, so monitoring is never rate limited, and after CORS,
  // so the dashboard can read a 429 response.
  app.use(rateLimiter({ requestsPerMinute, frontendApiKey }));

  if (docs) {
    app.get("/openapi.json", (_req, res) => {
      res.json(openapi);
    });
    app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: "Gibi Maps API" }));
  }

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
