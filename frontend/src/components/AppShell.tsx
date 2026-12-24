import { useEffect, useRef, type ReactNode } from "react";
import { Link, Outlet, useLocation, useNavigation } from "react-router";

/** Page chrome. Shows the matched route unless given `children` to show instead. */
export function AppShell({ children }: { children?: ReactNode }) {
  const navigation = useNavigation();
  const location = useLocation();
  const main = useRef<HTMLElement>(null);
  const lastPath = useRef(location.pathname);

  // Move focus to the new page after client-side navigation, so keyboard and
  // screen reader users start at the top of the content (NFR-02). Comparing
  // paths (not a first-render flag) keeps initial load untouched, including
  // under StrictMode's double-invoked effects.
  useEffect(() => {
    if (lastPath.current === location.pathname) return;
    lastPath.current = location.pathname;
    main.current?.focus();
  }, [location.pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      {navigation.state === "loading" && <div className="loading-bar" aria-hidden="true" />}
      <header className="site-header">
        <div className="container site-header__inner">
          <Link className="wordmark" to="/">
            <svg className="wordmark__mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
              <path
                d="M12 2.5a7 7 0 0 0-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 0 0-7-7Zm0 9.75a2.75 2.75 0 1 1 0-5.5 2.75 2.75 0 0 1 0 5.5Z"
                fill="currentColor"
              />
            </svg>
            Gibi Maps
          </Link>
        </div>
      </header>
      <main id="main" ref={main} className="container site-main" tabIndex={-1}>
        {children ?? <Outlet />}
      </main>
      <footer className="site-footer">
        <div className="container">
          <p>Campus information is reviewed by each university before it is published.</p>
        </div>
      </footer>
    </>
  );
}
