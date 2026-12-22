import type { LiveRelease } from "./campus-repository.ts";

/**
 * Fictional SAMPLE data for local development and tests. Names are invented
 * and coordinates sit near 0°, 0° in the Gulf of Guinea, far from any real
 * campus. Never put real JiT geography here (docs/04-geographic-data.md).
 *
 * Slugs are reused on purpose (`main`, `library`) so scoping bugs show up.
 */
const categories = [
  { key: "academic", label: "Academic building" },
  { key: "library", label: "Library" },
  { key: "services", label: "Student services" },
] as const;

export const sampleReleases: readonly LiveRelease[] = [
  {
    universitySlug: "example-university",
    universityName: "Example University",
    campusSlug: "main",
    dataClass: "SAMPLE",
    snapshot: {
      campusName: "Main Campus",
      viewport: [0.0, 0.0, 0.012, 0.009],
      categories,
      places: [
        {
          placeId: "p-eu-main-001",
          slug: "library",
          name: "Central Library",
          categoryKey: "library",
          description: "Reading rooms, study spaces, and the reference desk.",
          aliases: ["main library"],
          geometry: { type: "Point", coordinates: [0.004, 0.003] },
        },
        {
          placeId: "p-eu-main-002",
          slug: "engineering-block-a",
          name: "Engineering Block A",
          categoryKey: "academic",
          aliases: ["block a"],
          geometry: { type: "Point", coordinates: [0.008, 0.005] },
        },
        {
          placeId: "p-eu-main-003",
          slug: "registrar",
          name: "Registrar's Office",
          categoryKey: "services",
          description: "Enrollment, transcripts, and student records.",
          geometry: { type: "Point", coordinates: [0.006, 0.007] },
        },
      ],
    },
  },
  {
    universitySlug: "example-university",
    universityName: "Example University",
    campusSlug: "north",
    dataClass: "SAMPLE",
    snapshot: {
      campusName: "North Campus",
      viewport: [0.02, 0.02, 0.03, 0.028],
      categories,
      places: [
        {
          placeId: "p-eu-north-001",
          slug: "library",
          name: "North Campus Library",
          categoryKey: "library",
          geometry: { type: "Point", coordinates: [0.025, 0.024] },
        },
      ],
    },
  },
  {
    universitySlug: "sample-polytechnic",
    universityName: "Sample Polytechnic",
    campusSlug: "main",
    dataClass: "SAMPLE",
    snapshot: {
      campusName: "Riverside Campus",
      viewport: [-0.03, -0.02, -0.018, -0.011],
      categories,
      places: [
        {
          placeId: "p-sp-main-001",
          slug: "library",
          name: "Polytechnic Library",
          categoryKey: "library",
          geometry: { type: "Point", coordinates: [-0.024, -0.015] },
        },
        {
          placeId: "p-sp-main-002",
          slug: "workshop-hall",
          name: "Workshop Hall",
          categoryKey: "academic",
          geometry: { type: "Point", coordinates: [-0.021, -0.013] },
        },
      ],
    },
  },
];
