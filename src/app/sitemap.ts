import type { MetadataRoute } from 'next';
import { languages } from '@/app/i18n/settings';
import { durationSeconds } from '@/lib/json-ld';
import { excerpt } from '@/lib/excerpt';
import { SITE_URL, episodeTitle } from '@/lib/utils';
import { getCountryFileData, getCountryFileNames, getFileData, getFileNamesPerCountry } from '@/utils/data-utils';

const stripMd = (f: string) => f.replace(/\.md$/, '');
const abs = (path: string) => new URL(encodeURI(path), SITE_URL).href;
// Next writes sitemap fields verbatim, so escape XML special characters ourselves.
const xml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

type Extras = Pick<MetadataRoute.Sitemap[number], 'images' | 'videos'>;

/** Every page exists in EN and ES: one entry per language, each with both as alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  // No /shop: it is noindex until the shop exists. No lastModified: build time would claim
  // every page changed on every deploy.
  const paths: [string, number, (lng: string) => Extras][] = [
    ['', 1, () => ({})],
    ['/destinations', 0.9, () => ({})],
    ['/contact', 0.5, () => ({})],
  ];
  for (const country of getCountryFileNames('en').map(stripMd)) {
    paths.push([
      `/destinations/${country}`,
      0.8,
      (lng) => ({ images: [abs(`/images/countries/${country}/${getCountryFileData(country, lng).image}`)] }),
    ]);
    for (const site of getFileNamesPerCountry(country, 'en').map(stripMd)) {
      paths.push([
        `/destinations/${country}/${site}`,
        0.7,
        (lng) => {
          // Image + video sitemap: lets Google Images / Video list the poster and the episode.
          const e = getFileData(country, lng, site);
          const poster = abs(`/images/posters/${e.image}`);
          const name = episodeTitle(e.title, getCountryFileData(country, lng).name);
          return {
            images: [poster],
            videos: [
              {
                title: xml(e.subtitle ? `${name} – ${e.subtitle}` : name),
                description: xml(excerpt(e.content, 300) || e.subtitle || name),
                thumbnail_loc: poster,
                player_loc: `https://www.youtube.com/embed/${e.youtubeId}`,
                duration: durationSeconds(e.duration),
                publication_date: e.uploadDate,
              },
            ],
          };
        },
      ]);
    }
  }

  const url = (lng: string, path: string) => `${SITE_URL}/${lng}${path}`;
  return paths.flatMap(([path, priority, extras]) =>
    languages.map((lng) => ({
      url: url(lng, path),
      changeFrequency: 'monthly' as const,
      priority,
      alternates: { languages: Object.fromEntries(languages.map((l) => [l, url(l, path)])) },
      ...extras(lng),
    }))
  );
}
