/* eslint-disable @typescript-eslint/no-var-requires */
const createNextIntlPlugin = require('next-intl/plugin')

const withNextIntl = createNextIntlPlugin('./src/i18n.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // GitHub avatars for the admin ProfileMenu (NextAuth GitHub provider)
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
    ],
  },
  async headers() {
    // Área do cliente: página privada por token. Fora dos motores de busca,
    // sem cache partilhada e sem enviar o endereço a outros sites.
    const privateHeaders = [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'Cache-Control', value: 'private, no-store' },
    ]
    return [
      { source: '/cliente/:path*', headers: privateHeaders },
      { source: '/api/cliente/:path*', headers: privateHeaders },
    ]
  },
  experimental: {
    // @react-pdf/renderer ships ESM with default imports webpack can't
    // resolve when bundling (textkit → bidi-js). Run it as a native Node
    // import on the server runtime instead.
    serverComponentsExternalPackages: [
      '@react-pdf/renderer',
      '@react-pdf/textkit',
      '@react-pdf/layout',
      '@react-pdf/font',
    ],
  },
}

module.exports = withNextIntl(nextConfig)
