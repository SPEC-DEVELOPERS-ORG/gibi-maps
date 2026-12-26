export type AppEnv = "local" | "staging" | "production";

export interface Config {
  readonly appEnv: AppEnv;
  readonly port: number;
  readonly corsOrigins: readonly string[];
  /** Unset only in local development, which then serves sample data from memory. */
  readonly databaseUrl: string | undefined;
  /** Number of proxies, such as a load balancer, in front of this server. */
  readonly trustProxyHops: number;
  /** Secret that identifies the frontend server. See `security.ts`. */
  readonly frontendApiKey: string | undefined;
}

const APP_ENVS: readonly AppEnv[] = ["local", "staging", "production"];

/** Reads and validates settings once at startup. Fails fast on bad values. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  // No default on purpose: a server that forgot APP_ENV must not start, because
  // guessing "local" would serve SAMPLE data as if it were real.
  const appEnv = APP_ENVS.find((name) => name === env.APP_ENV);
  if (!appEnv) {
    throw new Error(`APP_ENV must be set to one of ${APP_ENVS.join(", ")} (see backend/.env.example)`);
  }

  const port = Number(env.PORT ?? 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  const corsOrigins = (env.CORS_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (appEnv !== "local" && corsOrigins.length === 0) {
    throw new Error(`CORS_ORIGINS is required in ${appEnv}`);
  }

  const trustProxyHops = Number(env.TRUST_PROXY_HOPS ?? 0);
  if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0 || trustProxyHops > 10) {
    throw new Error("TRUST_PROXY_HOPS must be an integer between 0 and 10");
  }

  // The length also rejects the example key, which is public in this repository.
  const frontendApiKey = env.FRONTEND_API_KEY || undefined;
  if (appEnv !== "local" && (frontendApiKey?.length ?? 0) < 32) {
    throw new Error(`FRONTEND_API_KEY must have at least 32 characters in ${appEnv}`);
  }

  const databaseUrl = env.DATABASE_URL || undefined;
  if (appEnv !== "local" && !databaseUrl) {
    throw new Error(`DATABASE_URL is required in ${appEnv}`);
  }

  return { appEnv, port, corsOrigins, databaseUrl, trustProxyHops, frontendApiKey };
}
