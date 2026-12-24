/** Runs once when the server starts. Stops a server that cannot reach the backend properly. */
export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const missing = ["API_URL", "FRONTEND_API_KEY"].filter((name) => !process.env[name]);
    if (missing.length > 0) {
      console.error(`Missing ${missing.join(" and ")}. Copy frontend/.env.example to frontend/.env.local.`);
      process.exit(1);
    }
  }
}
