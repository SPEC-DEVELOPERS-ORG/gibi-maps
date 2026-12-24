import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Stop `next dev` from writing an AGENTS.md into every teammate's checkout.
  agentRules: false,
  experimental: { agentUpgrade: false },
  transpilePackages: ["@gibi-maps/shared"],
  // Cache Components and Partial Prefetching stay off on purpose. Pages must
  // read the live release on every request and answer a withdrawn campus with a
  // real HTTP 404, which a prerendered shell prevents (docs/03-contracts.md).
};

export default nextConfig;
