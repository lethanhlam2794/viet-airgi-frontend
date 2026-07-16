import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pic.made-in-china.com',
      },
      {
        protocol: 'https',
        hostname: 'www.micstatic.com',
      },
      {
        protocol: 'https',
        hostname: 'image.made-in-china.com',
      },
      {
        protocol: 'https',
        hostname: 'vdone.greensoftware.asia',
        pathname: '/assets/banners/**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
    ],
  },
}

export default withNextIntl(nextConfig)
