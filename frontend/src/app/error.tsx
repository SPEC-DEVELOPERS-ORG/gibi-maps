"use client";

import { LoadFailed } from "@/features/status/LoadFailed.tsx";

/** Last resort for failures after proxy.ts let the request through. */
export default function ErrorPage() {
  return <LoadFailed />;
}
