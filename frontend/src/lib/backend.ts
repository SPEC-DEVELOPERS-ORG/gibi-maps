import "server-only";
import { FRONTEND_KEY_HEADER } from "@gibi-maps/shared";

/** Identifies this server to the backend, which would otherwise rate limit it. */
export const backendHeaders = () => ({ [FRONTEND_KEY_HEADER]: process.env.FRONTEND_API_KEY ?? "" });
