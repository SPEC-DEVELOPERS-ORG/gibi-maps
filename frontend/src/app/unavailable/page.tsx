import type { Metadata } from "next";
import { LoadFailed } from "@/features/status/LoadFailed.tsx";

export const metadata: Metadata = { title: "Something went wrong", robots: { index: false } };

/** Shown by proxy.ts, at the original address, when the backend is down. */
export default function UnavailablePage() {
  return <LoadFailed />;
}
