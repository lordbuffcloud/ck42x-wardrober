import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb', // Increase limit to 10MB for image uploads
    },
  },
  transpilePackages: ['lucide-react'],
};

export default nextConfig;
