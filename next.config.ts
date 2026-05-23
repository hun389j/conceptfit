import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.fashn.ai",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.segmind.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
