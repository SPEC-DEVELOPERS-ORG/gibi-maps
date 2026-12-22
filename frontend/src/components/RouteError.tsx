import { Link, useRouteError } from "react-router";
import { ApiNotFoundError } from "@gibi-maps/shared";
import { useDocumentTitle } from "../lib/use-document-title.ts";
import { NotFoundPage } from "../pages/NotFoundPage.tsx";

export function RouteError() {
  const error = useRouteError();
  if (error instanceof ApiNotFoundError) return <NotFoundPage />;
  return <LoadFailed />;
}

function LoadFailed() {
  useDocumentTitle("Something went wrong");
  return (
    <section className="stack" aria-labelledby="error-title">
      <h1 id="error-title">We couldn't load this page</h1>
      <p className="lede">Campus information is unavailable right now. Check your connection and try again.</p>
      <p>
        <Link to=".">Try again</Link> · <Link to="/">Go to all campuses</Link>
      </p>
    </section>
  );
}
