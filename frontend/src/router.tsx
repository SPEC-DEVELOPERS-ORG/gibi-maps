import { createBrowserRouter } from "react-router";
import { AppShell } from "./components/AppShell.tsx";
import { RouteError } from "./components/RouteError.tsx";
import { CampusPage, campusLoader } from "./pages/CampusPage.tsx";
import { HomePage, homeLoader } from "./pages/HomePage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";

// Routes mirror the public URL scope in docs/03-contracts.md.
export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    errorElement: <AppShell error={<RouteError />} />,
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
]);
