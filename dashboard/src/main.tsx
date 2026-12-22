import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import "@gibi-maps/shared/styles.css";
import "./styles/dashboard.css";
import { Layout } from "./Layout.tsx";
import { OverviewPage, overviewLoader } from "./pages/OverviewPage.tsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [{ index: true, element: <OverviewPage />, loader: overviewLoader }],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
