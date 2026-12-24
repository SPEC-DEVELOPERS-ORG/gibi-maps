import { campusPath, type UniversitySummary } from "@gibi-maps/shared";

export function UniversityDirectory({ universities }: { universities: readonly UniversitySummary[] }) {
  if (universities.length === 0) {
    return (
      <section className="card stack" aria-labelledby="empty-title">
        <h2 id="empty-title">No campuses are available yet</h2>
        <p className="muted">Campuses appear here once their university has reviewed and published them.</p>
      </section>
    );
  }

  return (
    <ul className="card-list" aria-label="Universities">
      {universities.map((university) => (
        <li key={university.slug} className="card stack-sm">
          <h2>{university.name}</h2>
          <ul className="campus-links">
            {university.campuses.map((campus) => (
              <li key={campus.slug}>
                <a href={campusPath(university.slug, campus.slug)}>
                  {campus.name}
                  <span className="visually-hidden">, {university.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
