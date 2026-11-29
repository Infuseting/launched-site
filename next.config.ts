import type { NextConfig } from 'next';

const isProd = process.env.NODE_ENV === 'production';
const isHttpsProd = isProd && (process.env.NEXT_PUBLIC_APP_URL?.startsWith('https://') ?? false);

const cspDirectives = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://discord.com",
  `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https://cdn.discordapp.com",
  "connect-src 'self'",
  ...(isHttpsProd ? ['upgrade-insecure-requests'] : []),
].join('; ');

const baseSecurityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
  ...(isHttpsProd
    ? [
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=63072000; includeSubDomains; preload',
        },
      ]
    : []),
];

const noIndexHeaders = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }];

const nextConfig: NextConfig = {
  experimental: {
    globalNotFound: true,
    // WSL2 9P mounts reject cross-process NTFS flock on .next/dev/lock.
    ...(process.env.WSL_DISTRO_NAME ? { lockDistDir: false } : {}),
  },
  images: {
    qualities: [75, 90],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: baseSecurityHeaders,
      },
      {
        // Preserve the strict sandbox CSP emitted by /api/sessions/[slug]/assets/[...file].
        source: '/((?!api/sessions/[^/]+/assets/).*)',
        headers: [{ key: 'Content-Security-Policy', value: cspDirectives }],
      },
      {
        source: '/api/:path*',
        headers: noIndexHeaders,
      },
      {
        source: '/dashboard/:path*',
        headers: noIndexHeaders,
      },
      {
        source: '/admin/:path*',
        headers: noIndexHeaders,
      },
      {
        source: '/launch/:path*',
        headers: noIndexHeaders,
      },
      {
        source: '/sessions',
        headers: noIndexHeaders,
      },
    ];
  },
};

export default nextConfig;
