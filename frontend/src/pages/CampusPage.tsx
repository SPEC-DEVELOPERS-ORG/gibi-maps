import { Link, useLoaderData, type LoaderFunctionArgs } from "react-router";
import { api } from "../lib/api.ts";
import { useDocumentTitle } from "../lib/use-document-title.ts";
import { SampleDataBanner } from "../components/SampleDataBanner.tsx";

export function campusLoader({ params, request }: LoaderFunctionArgs) {
  return api.getCampus(params.universitySlug ?? "", params.campusSlug ?? "", request.signal);
}

export function CampusPage() {
  const campus = useLoaderData<typeof campusLoader>();
  const categoryLabel = new Map(campus.categories.map((c) => [c.key, c.label]));
  useDocumentTitle(`${campus.campus.name}, ${campus.university.name}`);

  return (
    <div className="stack-lg">
      <nav aria-label="Breadcrumb">
        <Link to="/">All campuses</Link>
      </nav>

      <section className="stack" aria-labelledby="campus-title">
        <p className="eyebrow">{campus.university.name}</p>
        <h1 id="campus-title">{campus.campus.name}</h1>
        <SampleDataBanner dataClass={campus.campus.dataClass} />
      </section>

      {/* Search (GM-04) and the Leaflet map (GM-06) slot in here. */}

      <section className="stack" aria-labelledby="places-title">
        <h2 id="places-title">
          Places <span className="muted">({campus.places.length})</span>
        </h2>
        <ul className="place-list">
          {campus.places.map((place) => (
            <li key={place.placeId} className="place-list__item">
              <span className="place-list__name">{place.name}</span>
              <span className="place-list__category">{categoryLabel.get(place.categoryKey)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
