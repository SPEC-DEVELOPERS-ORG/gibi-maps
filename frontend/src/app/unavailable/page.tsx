import { LoadFailed, loadFailedMetadata } from "@/features/status/LoadFailed.tsx";

export const metadata = loadFailedMetadata;

/** Shown by proxy.ts, at the original address, when the backend is down. */
export default function UnavailablePage() {
  return <LoadFailed />;
}
