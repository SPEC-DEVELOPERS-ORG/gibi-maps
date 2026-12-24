import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="stack" aria-labelledby="not-found-title">
      <h1 id="not-found-title">We couldn&apos;t find that page</h1>
      <p className="lede">The campus or place may have moved, or it isn&apos;t published yet.</p>
      <p>
        <a href="/">See all campuses</a>
      </p>
    </section>
  );
}
