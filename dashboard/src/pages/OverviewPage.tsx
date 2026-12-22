import { useLoaderData, type LoaderFunctionArgs } from "react-router";
import type { UniversitySummary } from "@gibi-maps/shared";
import { api } from "../lib/api.ts";

interface Overview {
  readonly apiOnline: boolean;
  readonly universities: readonly UniversitySummary[];
}

export async function overviewLoader({ request }: LoaderFunctionArgs): Promise<Overview> {
  try {
    const [, list] = await Promise.all([api.health(request.signal), api.listUniversities(request.signal)]);
    return { apiOnline: true, universities: list.universities };
  } catch {
    return { apiOnline: false, universities: [] };
  }
}

export function OverviewPage() {
  const { apiOnline, universities } = useLoaderData<typeof overviewLoader>();
  const campusCount = universities.reduce((n, u) => n + u.campuses.length, 0);

  return (
    <div className="stack-lg">
      <section className="stack">
        <h1>Overview</h1>
        <p className="notice" role="note">
          Read-only preview. Sign-in, roles, and release actions are not built yet, so do not deploy this app.
        </p>
      </section>

      <dl className="stats">
        <div className="card">
          <dt>API</dt>
          <dd className={apiOnline ? "status status--ok" : "status status--down"}>
            {apiOnline ? "Online" : "Unreachable"}
          </dd>
        </div>
        <div className="card">
          <dt>Universities</dt>
          <dd>{universities.length}</dd>
        </div>
        <div className="card">
          <dt>Published campuses</dt>
          <dd>{campusCount}</dd>
        </div>
      </dl>

      <section className="stack">
        <h2>Published campuses</h2>
        {campusCount === 0 ? (
          <p className="muted">No campuses are published.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">University</th>
                  <th scope="col">Campus</th>
                  <th scope="col">Path</th>
                </tr>
              </thead>
              <tbody>
                {universities.flatMap((u) =>
                  u.campuses.map((c) => (
                    <tr key={`${u.slug}/${c.slug}`}>
                      <td>{u.name}</td>
                      <td>{c.name}</td>
                      <td>
                        <code>
                          {u.slug}/{c.slug}
                        </code>
                      </td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
