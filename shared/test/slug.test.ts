import { describe, expect, it } from "vitest";
import { campusPath, isValidSlug, placePath } from "../src/slug.ts";

describe("isValidSlug", () => {
  it.each(["main", "north-campus", "block-2", "a", "2024"])("accepts %s", (slug) => {
    expect(isValidSlug(slug)).toBe(true);
  });

  it.each(["", "Main", "-main", "main-", "north--campus", "north_campus", "north campus", "kämpus", "../etc"])(
    "rejects %j",
    (slug) => {
      expect(isValidSlug(slug)).toBe(false);
    },
  );
});

describe("public paths", () => {
  it("builds campus and place paths in the documented scope", () => {
    expect(campusPath("example-university", "main")).toBe("/universities/example-university/campuses/main");
    expect(placePath("example-university", "main", "library")).toBe(
      "/universities/example-university/campuses/main/places/library",
    );
  });
});
