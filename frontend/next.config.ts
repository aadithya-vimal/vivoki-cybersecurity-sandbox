import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["better-sqlite3", "pg"],
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "motion"],
    cpus: 1,
    workerThreads: false,
  },
};

export default nextConfig;
