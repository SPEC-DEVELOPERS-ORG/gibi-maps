export function LoadFailed() {
  return (
    <section className="stack" aria-labelledby="error-title">
      <h1 id="error-title">We couldn&apos;t load this page</h1>
      <p className="lede">Campus information is unavailable right now. Please try again in a moment.</p>
      <p>
        {/* An empty href reloads the address the visitor asked for. */}
        <a href="">Try again</a> · <a href="/">Go to all campuses</a>
      </p>
    </section>
  );
}
