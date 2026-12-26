import { NextResponse, type NextRequest } from "next/server";
import { campusPath, isValidSlug } from "@gibi-maps/shared";
import { backendHeaders } from "@/lib/backend.ts";

export const config = {
  matcher: ["/", "/universities/:universitySlug/campuses/:campusSlug/:rest*"],
};

/**
 * Asks the backend whether the page can be shown before rendering starts.
 *
 * When a page calls `notFound()` or throws, Next.js sends an empty body and
 * draws the message in the browser. Visitors without JavaScript would see a
 * blank page (FR-02), so these cases get a complete page from here instead.
 * `lib/api.ts` covers a backend that changes between this check and the page.
 */
export async function proxy(request: NextRequest) {
  // Split first so an encoded slash stays inside its slug for validation.
  let segments: string[];
  try {
    segments = request.nextUrl.pathname.split("/").map(decodeURIComponent);
  } catch (error) {
    if (error instanceof URIError) return new NextResponse("Bad request", { status: 400 });
    throw error;
  }
  const [, , universitySlug, , campusSlug] = segments;

  let apiPath = "/api/universities";
  if (universitySlug !== undefined && campusSlug !== undefined) {
    if (!isValidSlug(universitySlug) || !isValidSlug(campusSlug)) return missing(request);
    apiPath = `/api${campusPath(universitySlug, campusSlug)}`;
  }

  try {
    // HEAD: the status is enough here, and the page then loads the data itself.
    const { ok, status } = await fetch(`${process.env.API_URL?.replace(/\/+$/, "")}${apiPath}`, {
      method: "HEAD",
      headers: backendHeaders(),
      signal: AbortSignal.timeout(5_000),
    });
    if (status === 404) return missing(request);
    return ok ? NextResponse.next() : unavailable(request);
  } catch (error) {
    console.error(error);
    return unavailable(request);
  }
}

/** No route matches this path, so Next.js renders the full not-found page. */
const missing = (request: NextRequest) => NextResponse.rewrite(new URL("/not-found", request.url));

const unavailable = (request: NextRequest) =>
  NextResponse.rewrite(new URL("/unavailable", request.url), { status: 503 });
