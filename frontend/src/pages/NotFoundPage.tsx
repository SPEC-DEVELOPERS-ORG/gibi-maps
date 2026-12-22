import { Link } from "react-router";
import { useDocumentTitle } from "../lib/use-document-title.ts";

export function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <section className="stack" aria-labelledby="not-found-title">
      <h1 id="not-found-title">We couldn't find that page</h1>
      <p className="lede">The campus or place may have moved, or it isn't published yet.</p>
      <p>
        <Link to="/">See all campuses</Link>
      </p>
    </section>
  );
}
