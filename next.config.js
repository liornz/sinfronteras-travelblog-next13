/** @type {import('next').NextConfig} */
// PWA: the service worker is built by `serwist build` (see serwist.config.mjs, src/app/sw.ts).
const nextConfig = {
  turbopack: {},
  sassOptions: {
    api: 'modern-compiler',
    silenceDeprecations: ['legacy-js-api'],
  },
};

module.exports = nextConfig;
