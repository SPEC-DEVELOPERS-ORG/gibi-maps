import type { DataClass } from "@gibi-maps/shared";

/** Labels fictional geography so nobody mistakes it for a real campus. */
export function SampleDataBanner({ dataClass }: { dataClass: DataClass }) {
  if (dataClass !== "SAMPLE") return null;
  return (
    <p className="notice" role="note">
      <strong>Sample data.</strong> These places and locations are fictional, for development and testing only.
    </p>
  );
}
