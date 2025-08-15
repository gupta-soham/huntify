import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Skip type checking during build for faster builds
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'img.clerk.com',
      },
      {
        protocol: 'https',
        hostname: 'images.clerk.dev',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  experimental: {},
  allowedDevOrigins: ["fox-engaged-remarkably.ngrok-free.app"]
};

export default nextConfig;
