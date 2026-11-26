import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/design", destination: "/bookshelf", permanent: true }]
  },
};

export default nextConfig;
