import { useLoaderData, useRevalidator, type LoaderFunctionArgs } from "react-router";
import type { UniversitySummary } from "@gibi-maps/shared";
import { api } from "../lib/api.ts";

/** `null` means the API could not be reached, which is not the same as empty. */
type Overview = readonly UniversitySummary[] | null;

export async function overviewLoader({ request }: LoaderFunctionArgs): Promise<Overview> {
  try {
    return (await api.listUniversities(request.signal)).universities;
  } catch (error) {
    if (request.signal.aborted) throw error;
    console.error(error);
    return null;
  }
}

export function OverviewPage() {
  const universities = useLoaderData<typeof overviewLoader>();
  const { revalidate, state } = useRevalidator();

  return (
    <div className="stack-lg">
      <section className="stack">
        <h1>Overview</h1>
        <p className="notice" role="note">
          Read-only preview. Sign-in, roles, and release actions are not built yet, so do not deploy this app.
        </p>
      </section>

      {universities ? (
        <PublishedCampuses universities={universities} />
      ) : (
        <section className="card stack" role="alert">
          <h2 className="status--down">API unreachable</h2>
          <p>Published campuses can't be shown until the backend responds.</p>
          <button type="button" onClick={() => void revalidate()} disabled={state === "loading"}>
            {state === "loading" ? "Checking…" : "Try again"}
          </button>
        </section>
      )}
    </div>
  );
}

function PublishedCampuses({ universities }: { universities: readonly UniversitySummary[] }) {
  const campusCount = universities.reduce((n, u) => n + u.campuses.length, 0);

  return (
    <>
      <dl className="stats">
        <div className="card">
          <dt>API</dt>
          <dd className="status--ok">Online</dd>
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
                  <th scope="col">Data</th>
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
                      <td>{c.dataClass === "SAMPLE" ? "Sample" : "Verified"}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
