import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // swcMinify: true,
  // Configure any experimental features if needed
  experimental: {
    // serverActions: true,
  },
  // Add any rewrites or redirects if needed
  async redirects() {
    return [
      {
        source: '/profile',
        destination: '/dashboard/profile',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
