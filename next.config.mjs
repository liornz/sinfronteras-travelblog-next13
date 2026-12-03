import fs from 'node:fs';
import path from 'node:path';

// PWA: the service worker is built by `serwist build` (see serwist.config.mjs, src/app/sw.ts).
const imageSizes = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'image-sizes.json'), 'utf-8'));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {},
  // Pre-resized WebP files from scripts/build-images.mjs instead of Vercel's paid optimizer.
  // YouTube thumbnails (i.ytimg.com) pass through the loader unchanged.
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    deviceSizes: imageSizes.deviceSizes,
    imageSizes: imageSizes.imageSizes,
    // 30: blurred backdrops (the loader serves the 75 files for both).
    qualities: [30, 75],
  },
};

export default nextConfig;
