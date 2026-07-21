import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  devIndicators: false,
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
