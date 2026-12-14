import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['*.run.app', '*.googleusercontent.com', 'null'],
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
