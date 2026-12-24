/**
 * Public slugs are lowercase ASCII letters and digits, with single internal
 * hyphens (docs/03-contracts.md). Shared by route handling and the release
 * validator, so both agree on what a well-formed slug is.
 */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidSlug(value: string): boolean {
  return SLUG_PATTERN.test(value);
}

/** Builds the public campus path. Both slugs must already be valid. */
export function campusPath(universitySlug: string, campusSlug: string): string {
  return `/universities/${universitySlug}/campuses/${campusSlug}`;
}

/** Builds the public place detail path. All slugs must already be valid. */
export function placePath(universitySlug: string, campusSlug: string, placeSlug: string): string {
  return `${campusPath(universitySlug, campusSlug)}/places/${placeSlug}`;
}
