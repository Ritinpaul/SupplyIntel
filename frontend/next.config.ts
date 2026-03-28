import type { NextConfig } from "next";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const nextConfig: NextConfig = {
  reactCompiler: true,

  // Proxy /api/* requests to FastAPI during development — avoids browser CORS preflight errors.
  // Production: set NEXT_PUBLIC_API_URL to the deployed backend URL.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
