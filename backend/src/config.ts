export type AppEnv = "local" | "staging" | "production";

export interface Config {
  readonly appEnv: AppEnv;
  readonly port: number;
  readonly corsOrigins: readonly string[];
}

const APP_ENVS: readonly AppEnv[] = ["local", "staging", "production"];

/** Reads and validates settings once at startup. Fails fast on bad values. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const appEnv = (env.APP_ENV ?? "local") as AppEnv;
  if (!APP_ENVS.includes(appEnv)) {
    throw new Error(`APP_ENV must be one of ${APP_ENVS.join(", ")}`);
  }

  const port = Number(env.PORT ?? 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  const corsOrigins = (env.CORS_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (appEnv === "production" && corsOrigins.length === 0) {
    throw new Error("CORS_ORIGINS is required in production");
  }

  return { appEnv, port, corsOrigins };
}
