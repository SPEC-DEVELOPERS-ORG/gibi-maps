import { createBrowserRouter, type RouteObject } from "react-router";
import { AppShell } from "./components/AppShell.tsx";
import { RouteError } from "./components/RouteError.tsx";
import { CampusPage, campusLoader } from "./pages/CampusPage.tsx";
import { HomePage, homeLoader } from "./pages/HomePage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";

// Routes mirror the public URL scope in docs/03-contracts.md.
export const routes: RouteObject[] = [
  {
    path: "/",
    element: <AppShell />,
    // Shown while the first page's data loads, so a slow API is never a blank page.
    hydrateFallbackElement: (
      <AppShell>
        <p role="status">Loading campus information…</p>
      </AppShell>
    ),
    errorElement: (
      <AppShell>
        <RouteError />
      </AppShell>
    ),
    children: [
      { index: true, element: <HomePage />, loader: homeLoader },
      {
        path: "universities/:universitySlug/campuses/:campusSlug",
        element: <CampusPage />,
        loader: campusLoader,
        errorElement: <RouteError />,
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
