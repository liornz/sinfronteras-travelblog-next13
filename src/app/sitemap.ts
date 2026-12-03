import type { MetadataRoute } from 'next';
import { languages } from '@/app/i18n/settings';
import { SITE_URL } from '@/lib/utils';
import { getCountryFileNames, getFileNamesPerCountry } from '@/utils/data-utils';

const stripMd = (f: string) => f.replace(/\.md$/, '');

/** Every page exists in EN and ES: one entry per language, each with both as alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  // No /shop: it is noindex until the shop exists. No lastModified: build time would claim
  // every page changed on every deploy.
  const paths: [string, number][] = [
    ['', 1],
    ['/destinations', 0.9],
    ['/contact', 0.5],
  ];
  for (const country of getCountryFileNames('en').map(stripMd)) {
    paths.push([`/destinations/${country}`, 0.8]);
    for (const site of getFileNamesPerCountry(country, 'en').map(stripMd)) {
      paths.push([`/destinations/${country}/${site}`, 0.7]);
    }
  }

  const url = (lng: string, path: string) => `${SITE_URL}/${lng}${path}`;
  return paths.flatMap(([path, priority]) =>
    languages.map((lng) => ({
      url: url(lng, path),
      changeFrequency: 'monthly' as const,
      priority,
      alternates: { languages: Object.fromEntries(languages.map((l) => [l, url(l, path)])) },
    }))
  );
}
