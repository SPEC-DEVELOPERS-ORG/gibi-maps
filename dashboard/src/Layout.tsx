import type { ReactNode } from "react";
import { Link, Outlet } from "react-router";

export function Layout({ children }: { children?: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link className="wordmark" to="/">
            Gibi Maps <span className="badge">Admin</span>
          </Link>
        </div>
      </header>
      <main id="main" className="container site-main" tabIndex={-1}>
        {children ?? <Outlet />}
      </main>
    </>
  );
}
