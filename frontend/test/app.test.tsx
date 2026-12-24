import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CampusResponse, DataClass, UniversityListResponse } from "@gibi-maps/shared";
import { routes } from "../src/router.tsx";

const campusUrl = "/universities/example-university/campuses/main";

const list = (dataClass: DataClass): UniversityListResponse => ({
  universities: [
    { slug: "example-university", name: "Example University", campuses: [{ slug: "main", name: "Main Campus", dataClass }] },
  ],
});

const campus: CampusResponse = {
  university: { slug: "example-university", name: "Example University" },
  campus: { slug: "main", name: "Main Campus", dataClass: "SAMPLE" },
  viewport: [0, 0, 1, 1],
  categories: [{ key: "library", label: "Library" }],
  places: [
    {
      placeId: "p1",
      slug: "central",
      name: "Central Reading Room",
      categoryKey: "library",
      geometry: { type: "Point", coordinates: [0.5, 0.5] },
    },
  ],
};

/** Renders the real routes with `respond` standing in for the backend. */
function visit(path: string, respond: (url: string) => Response | Promise<Response>) {
  vi.stubGlobal("fetch", (url: string) => Promise.resolve(respond(url)));
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
}

const heading = (name: string) => screen.findByRole("heading", { level: 1, name });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("frontend", () => {
  it("shows a loading message, not a blank page, while the API is slow", async () => {
    visit("/", () => new Promise<Response>(() => {}));
    expect((await screen.findByRole("status")).textContent).toContain("Loading");
  });

  it("explains an empty directory", async () => {
    visit("/", () => Response.json({ universities: [] }));
    expect(await screen.findByText("No campuses are available yet")).toBeTruthy();
  });

  it("labels sample data on the home page, and only sample data", async () => {
    visit("/", () => Response.json(list("SAMPLE")));
    expect(await screen.findByText("Sample data.")).toBeTruthy();
    cleanup();
    visit("/", () => Response.json(list("VERIFIED")));
    await heading("Find your way around campus");
    expect(screen.queryByText("Sample data.")).toBeNull();
  });

  it("opens a campus and moves focus to the new page, but not on first load", async () => {
    visit("/", (url) => Response.json(url.endsWith("/campuses/main") ? campus : list("SAMPLE")));
    const link = await screen.findByRole("link", { name: "Main Campus, Example University" });
    expect(document.activeElement).toBe(document.body);

    fireEvent.click(link);
    await heading("Main Campus");
    expect(screen.getByText("Central Reading Room")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("main"));
    expect(document.title).toBe("Main Campus, Example University · Gibi Maps");
  });

  it("shows not found for an unpublished campus", async () => {
    visit(campusUrl, () => new Response(null, { status: 404 }));
    await heading("We couldn't find that page");
    await waitFor(() => expect(document.title).toBe("Page not found · Gibi Maps"));
  });

  it.each(["/", campusUrl])("recovers from a failed load of %s with Try again", async (path) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    let healthy = false;
    visit(path, () =>
      healthy ? Response.json(path === "/" ? list("SAMPLE") : campus) : new Response(null, { status: 500 }),
    );
    await heading("We couldn't load this page");
    healthy = true;
    fireEvent.click(screen.getByRole("link", { name: "Try again" }));
    await heading(path === "/" ? "Find your way around campus" : "Main Campus");
  });
});
