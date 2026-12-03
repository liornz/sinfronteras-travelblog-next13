import { SITE_URL, localeHref } from '@/lib/utils';

/** Structured data for search engines. `<` is escaped so text can't close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

export const abs = (path: string) => new URL(encodeURI(path), SITE_URL).href;

export const PERSON_ID = `${SITE_URL}/#victor-alaluf`;
export const BLOG_ID = `${SITE_URL}/#blog`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Breadcrumb trail; each item is [name, app path without locale]. */
export function breadcrumbs(lng: string, items: [string, string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: abs(localeHref(lng, path)),
    })),
  };
}

/** 'PT19M34S' → 1174 */
export function durationSeconds(iso?: string) {
  const m = iso?.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  return m ? (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + +(m[3] ?? 0) : undefined;
}
