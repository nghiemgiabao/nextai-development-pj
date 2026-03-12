import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone', // Important for Docker — produces minimal self-contained build
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.API_URL || 'http://localhost:3005'}/:path*`,
      },
      {
        source: '/answer/:path*',
        destination: `${process.env.QA_URL || 'http://localhost:3001'}/:path*`,
      },
    ];
  },
};

export default nextConfig;