import { Link, useLoaderData, type LoaderFunctionArgs } from "react-router";
import { campusPath } from "@gibi-maps/shared";
import { SampleDataBanner } from "../components/SampleDataBanner.tsx";
import { api } from "../lib/api.ts";
import { useDocumentTitle } from "../lib/use-document-title.ts";

export function homeLoader({ request }: LoaderFunctionArgs) {
  return api.listUniversities(request.signal);
}

export function HomePage() {
  const { universities } = useLoaderData<typeof homeLoader>();
  const hasSample = universities.some((u) => u.campuses.some((c) => c.dataClass === "SAMPLE"));
  useDocumentTitle("");

  return (
    <div className="stack-lg">
      <section className="stack" aria-labelledby="home-title">
        <h1 id="home-title">Find your way around campus</h1>
        <p className="lede">Choose your university and campus to search for buildings, offices, and services.</p>
        <SampleDataBanner dataClass={hasSample ? "SAMPLE" : "VERIFIED"} />
      </section>

      {universities.length === 0 ? (
        <section className="card stack" aria-labelledby="empty-title">
          <h2 id="empty-title">No campuses are available yet</h2>
          <p className="muted">Campuses appear here once their university has reviewed and published them.</p>
        </section>
      ) : (
        <ul className="card-list" aria-label="Universities">
          {universities.map((university) => (
            <li key={university.slug} className="card stack-sm">
              <h2>{university.name}</h2>
              <ul className="campus-links">
                {university.campuses.map((campus) => (
                  <li key={campus.slug}>
                    <Link to={campusPath(university.slug, campus.slug)}>
                      {campus.name}
                      <span className="visually-hidden">, {university.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
