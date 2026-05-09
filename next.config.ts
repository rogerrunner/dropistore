import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'd39ru7awumhhs2.cloudfront.net' },
      { protocol: 'https', hostname: '*.amazonaws.com' },
      { protocol: 'https', hostname: 'dropi.co' },
      { protocol: 'https', hostname: '*.dropi.co' },
      { protocol: 'https', hostname: 'app.dropi.co' },
      { protocol: 'http', hostname: '*' },
      { protocol: 'https', hostname: '*' },
    ],
  },
}

export default nextConfig
