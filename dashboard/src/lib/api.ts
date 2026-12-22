import { createApiClient } from "@gibi-maps/shared";

export const api = createApiClient(import.meta.env.VITE_API_URL);
