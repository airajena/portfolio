import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: { root: __dirname },
  // Lets a phone on the same Wi-Fi load the dev server.
  allowedDevOrigins: ["192.168.*.*"],
  // The old portfolio used /projects; keep shared links working.
  redirects: async () => [
    { source: "/projects", destination: "/work", permanent: true },
    { source: "/projects/:slug", destination: "/work/:slug", permanent: true },
  ],
};

export default nextConfig;
