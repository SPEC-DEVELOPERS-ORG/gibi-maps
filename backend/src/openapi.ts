/**
 * The API's OpenAPI document, shown by Swagger UI at `/docs`.
 *
 * Update it in the same change as the route. `test/openapi.test.ts` fails when
 * a route is missing here or a real response does not match its schema.
 */

const json = (schema: string, description: string) => ({
  description,
  content: { "application/json": { schema: { $ref: `#/components/schemas/${schema}` } } },
});

const rateLimited = json("ApiError", "Too many requests from this address. `Retry-After` gives the wait in seconds.");
const badRequest = json("ApiError", "The address contains invalid percent-encoding.");
const serverError = json("ApiError", "Unexpected error. The response never includes internal details.");

const object = (properties: Record<string, object>, optional: string[] = []) => ({
  type: "object",
  additionalProperties: false,
  required: Object.keys(properties).filter((name) => !optional.includes(name)),
  properties,
});

const list = (schema: string) => ({ type: "array", items: { $ref: `#/components/schemas/${schema}` } });
const text = (example: string) => ({ type: "string", examples: [example] });
const slug = (example: string) => ({ type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$", examples: [example] });
const slugParam = (name: string, example: string) => ({
  name,
  in: "path",
  required: true,
  // Swagger UI fills in "Try it out" from here, not from the schema.
  example,
  schema: slug(example),
});

/** Fields shared by campus and place responses. */
const scope = {
  university: object({ slug: slug("example-university"), name: text("Example University") }),
  campus: { $ref: "#/components/schemas/CampusSummary" },
  viewport: { $ref: "#/components/schemas/Viewport" },
};

export const openapi = {
  openapi: "3.1.0",
  info: {
    title: "Gibi Maps API",
    version: "0.1.0",
    description:
      "Published campus maps and places. All endpoints are public and read-only. Outside production the data is fictional and marked `SAMPLE`.",
  },
  servers: [{ url: "/" }],
  tags: [
    { name: "Campuses", description: "Universities, campuses, and their places" },
    { name: "Operations", description: "Monitoring" },
  ],
  paths: {
    "/api/universities": {
      get: {
        tags: ["Campuses"],
        operationId: "listUniversities",
        summary: "List universities with a published campus",
        responses: {
          200: json("UniversityList", "Universities and their campuses, sorted by name. Empty if none is published."),
          429: rateLimited,
          500: serverError,
        },
      },
    },
    "/api/universities/{universitySlug}/campuses/{campusSlug}": {
      get: {
        tags: ["Campuses"],
        operationId: "getCampus",
        summary: "Get a published campus and its places",
        parameters: [slugParam("universitySlug", "example-university"), slugParam("campusSlug", "main")],
        responses: {
          200: json("Campus", "The campus's live release."),
          400: badRequest,
          404: json("ApiError", "The campus does not exist or is not published."),
          429: rateLimited,
          500: serverError,
        },
      },
    },
    "/api/universities/{universitySlug}/campuses/{campusSlug}/places/{placeSlug}": {
      get: {
        tags: ["Campuses"],
        operationId: "getPlace",
        summary: "Get one place on a published campus",
        parameters: [
          slugParam("universitySlug", "example-university"),
          slugParam("campusSlug", "main"),
          slugParam("placeSlug", "library"),
        ],
        responses: {
          200: json("PlaceDetail", "The place, its category, and its campus."),
          400: badRequest,
          404: json("ApiError", "The place is not in the campus's live release, or the campus is not published."),
          429: rateLimited,
          500: serverError,
        },
      },
    },
    "/healthz": {
      get: {
        tags: ["Operations"],
        operationId: "getHealth",
        summary: "Check that the API can serve data",
        description: "Not rate limited.",
        responses: {
          200: json("Health", "Published data can be read."),
          503: json("Health", "The database cannot be reached."),
        },
      },
    },
  },
  components: {
    schemas: {
      Health: object({ status: { type: "string", enum: ["ok", "unavailable"] } }),
      ApiError: object({
        error: object({
          code: { type: "string", enum: ["not_found", "bad_request", "rate_limited", "internal"] },
          message: text("Campus not found"),
        }),
      }),
      DataClass: {
        type: "string",
        enum: ["SAMPLE", "VERIFIED"],
        description: "`SAMPLE` data is fictional and never served in production.",
      },
      CampusSummary: object({
        slug: slug("main"),
        name: text("Main Campus"),
        dataClass: { $ref: "#/components/schemas/DataClass" },
      }),
      University: object({
        slug: slug("example-university"),
        name: text("Example University"),
        campuses: list("CampusSummary"),
      }),
      UniversityList: object({ universities: list("University") }),
      Category: object({ key: text("library"), label: text("Library") }),
      Point: object({
        type: { const: "Point" },
        coordinates: {
          type: "array",
          prefixItems: [
            { type: "number", minimum: -180, maximum: 180, description: "Longitude" },
            { type: "number", minimum: -90, maximum: 90, description: "Latitude" },
          ],
          minItems: 2,
          maxItems: 2,
          description: "GeoJSON order: **longitude first**, then latitude.",
          examples: [[0.004, 0.003]],
        },
      }),
      Place: object(
        {
          slug: slug("library"),
          name: text("Central Library"),
          categoryKey: { ...text("library"), description: "The `key` of an entry in `categories`." },
          description: text("Reading rooms, study spaces, and the reference desk."),
          geometry: { $ref: "#/components/schemas/Point" },
        },
        ["description"],
      ),
      Viewport: {
        type: "array",
        items: { type: "number" },
        minItems: 4,
        maxItems: 4,
        description: "Map area to show, as west, south, east, north.",
        examples: [[0, 0, 0.012, 0.009]],
      },
      PlaceDetail: object({ ...scope, place: { $ref: "#/components/schemas/Place" }, category: { $ref: "#/components/schemas/Category" } }),
      Campus: object({
        ...scope,
        categories: list("Category"),
        places: list("Place"),
      }),
    },
  },
};
