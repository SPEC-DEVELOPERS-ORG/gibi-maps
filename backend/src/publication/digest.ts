import { createHash } from "node:crypto";

/**
 * Canonical JSON as defined by RFC 8785: object keys sorted, no whitespace, and
 * numbers in their shortest form. Equal data always gives equal text, so its
 * digest identifies an artifact however the source file was formatted.
 */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (typeof value === "object" && value !== null) {
    const members = Object.entries(value)
      .filter(([, member]) => member !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([key, member]) => `${JSON.stringify(key)}:${canonicalJson(member)}`);
    return `{${members.join(",")}}`;
  }
  if (typeof value === "number" && !Number.isFinite(value)) throw new TypeError(`${value} is not valid in JSON`);
  const text = JSON.stringify(value) as string | undefined;
  if (text === undefined) throw new TypeError(`A ${typeof value} is not valid in JSON`);
  return text;
}

/** SHA-256 of the canonical JSON, as lowercase hexadecimal. */
export const artifactDigest = (artifact: unknown): string =>
  createHash("sha256").update(canonicalJson(artifact)).digest("hex");
