/** @type {import('next').NextConfig} */
// PWA: the service worker is built by `serwist build` (see serwist.config.mjs, src/app/sw.ts).
const nextConfig = {
  turbopack: {},
  images: {
    // YouTube video thumbnails for the click-to-load player.
    remotePatterns: [{ protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' }],
    formats: ['image/avif', 'image/webp'],
    // 30: blurred backdrops.
    qualities: [30, 75],
  },
};

module.exports = nextConfig;
