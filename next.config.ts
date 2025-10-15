import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/contacts/:path*',
        destination: 'https://localhost:7193/api/contacts/:path*'
      }
    ];
  }
};

export default nextConfig;
