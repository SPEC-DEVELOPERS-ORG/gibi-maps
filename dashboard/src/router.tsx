import type { RouteObject } from "react-router";
import { Layout } from "./Layout.tsx";
import { OverviewPage, overviewLoader } from "./pages/OverviewPage.tsx";

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <Layout />,
    hydrateFallbackElement: (
      <Layout>
        <p role="status">Loading…</p>
      </Layout>
    ),
    children: [{ index: true, element: <OverviewPage />, loader: overviewLoader }],
  },
  {
    path: "*",
    element: (
      <Layout>
        <h1>Page not found</h1>
      </Layout>
    ),
  },
];
