/** Runs once when the server starts. Stops a server that has no backend address. */
export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && !process.env.API_URL) {
    console.error("API_URL is not set. Copy frontend/.env.example to frontend/.env.local.");
    process.exit(1);
  }
}
