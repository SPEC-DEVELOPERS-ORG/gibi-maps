import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routes } from "../src/router.tsx";

function visit(respond: () => Response) {
  vi.stubGlobal("fetch", () => Promise.resolve(respond()));
  render(<RouterProvider router={createMemoryRouter(routes)} />);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("overview", () => {
  it("does not report an outage as an empty directory, and can retry", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    let healthy = false;
    visit(() => (healthy ? Response.json({ universities: [] }) : new Response(null, { status: 503 })));

    expect((await screen.findByRole("alert")).textContent).toContain("API unreachable");
    expect(screen.queryByText("No campuses are published.")).toBeNull();

    healthy = true;
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("No campuses are published.")).toBeTruthy();
  });

  it("lists published campuses with their data class", async () => {
    visit(() =>
      Response.json({
        universities: [{ slug: "u", name: "Uni", campuses: [{ slug: "c", name: "Camp", dataClass: "SAMPLE" }] }],
      }),
    );
    expect(await screen.findByRole("cell", { name: "Camp" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "Sample" })).toBeTruthy();
  });
});
