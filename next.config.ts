import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output bundles all server code for deployment without node_modules
  // Required for AWS EC2 / Docker / any non-Vercel host
  output: "standalone",
};

export default nextConfig;
