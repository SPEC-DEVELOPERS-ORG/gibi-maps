import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@gibi-maps/shared/styles.css";
import "./app.css";

// Render every page per request: published data changes without a deploy.
// Do not add loading.tsx to these routes. It sends the page before the data is
// known, so a missing campus could no longer answer with HTTP 404.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Gibi Maps", template: "%s · Gibi Maps" },
  description: "Find buildings, offices, and services on your university campus.",
};

export const viewport: Viewport = { themeColor: "#0f5c4d" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <header className="site-header">
          <div className="container site-header__inner">
            {/* Links are plain <a> tags so each page load reads the live release. */}
            <a className="wordmark" href="/">
              <svg className="wordmark__mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                <path
                  d="M12 2.5a7 7 0 0 0-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 0 0-7-7Zm0 9.75a2.75 2.75 0 1 1 0-5.5 2.75 2.75 0 0 1 0 5.5Z"
                  fill="currentColor"
                />
              </svg>
              Gibi Maps
            </a>
          </div>
        </header>
        <main id="main" className="container site-main" tabIndex={-1}>
          {children}
        </main>
        <footer className="site-footer">
          <div className="container">
            <p>Campus information is reviewed by each university before it is published.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
