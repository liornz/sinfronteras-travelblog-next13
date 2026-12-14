import type { Metadata } from 'next';
import Picture from '@/components/ui/picture';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRightIcon } from 'lucide-react';
import { useTranslation } from '@/app/i18n';
import { languages } from '@/app/i18n/settings';
import EpisodeCard from '@/components/destinations/episode-card';
import { episodeTitle, localeHref, pageAlternates } from '@/lib/utils';
import { JsonLd, PERSON_ID, abs, breadcrumbs } from '@/lib/json-ld';

/** Unique place names of a country's episodes: "Yangon - Day 2" → "Yangon". */
const placeNames = (titles: string[], country: string) => [
  ...new Set(titles.map((t) => episodeTitle(t, country).replace(/\s*[-–]\s*(Day|Día)\s*\d+$/i, ''))),
];
import { countryExists, getCountryFileData, getCountryFileNames, getDestinationsPerCountry } from '@/utils/data-utils';

type Props = {
  params: Promise<{ lng: string; country: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, lng } = await params;
  if (!countryExists(country, lng)) notFound();
  const { name, image } = getCountryFileData(country, lng);
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'destinations');
  const places = placeNames(getDestinationsPerCountry(country, lng).map((e) => e.title), name);
  return {
    title: `${name} – ${t('title')}`,
    description: t('countryMeta', { country: name, places: places.join(', ') }),
    openGraph: { images: [`/images/countries/${country}/${image}`] },
    alternates: pageAlternates(lng, `/destinations/${country}`),
  };
}

export default async function CountryPage({ params }: Props) {
  const { lng, country } = await params;
  if (!countryExists(country, lng)) notFound();
  // Server-side i18n helper (async function), not a React hook despite its name.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'destinations');
  const data = getCountryFileData(country, lng);
  const episodes = getDestinationsPerCountry(country, lng);

  const pageUrl = abs(localeHref(lng, `/destinations/${country}`));
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': pageUrl,
        url: pageUrl,
        name: `${data.name} – Sin Fronteras`,
        inLanguage: lng,
        author: { '@id': PERSON_ID },
        about: { '@type': 'Country', name: data.name },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: episodes.map((e, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: abs(localeHref(lng, `/destinations/${country}/${e.slug}`)),
            name: episodeTitle(e.title, data.name),
          })),
        },
      },
      breadcrumbs(lng, [
        [t('title'), '/destinations'],
        [data.name, `/destinations/${country}`],
      ]),
    ],
  };

  return (
    <>
      <JsonLd data={ld} />
      <header className="relative isolate -mt-(--header-height) flex h-[52svh] min-h-80 items-end overflow-hidden md:h-[60svh]">
        <Picture
          src={`/images/countries/${country}/${data.image}`}
          alt={data.name}
          fill
          preload
          sizes="100vw"
          placeholder="blur"
          blurDataURL={data.blurDataURL}
          className="-z-10 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-background via-black/40 to-black/50" />
        <div className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="m-0 flex list-none items-center gap-1 p-0 text-xs font-medium tracking-[0.14em] text-white/75 uppercase">
              <li>
                <Link href={localeHref(lng, '/destinations')} className="transition-colors hover:text-brand">
                  {t('title')}
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRightIcon className="size-3.5" />
              </li>
              <li aria-current="page" className="text-white">
                {data.name}
              </li>
            </ol>
          </nav>
          <h1 className="mt-3 mb-0 flex items-center gap-4 font-display text-5xl leading-none font-semibold tracking-wide text-white uppercase [text-shadow:0_2px_20px_rgb(0_0_0/0.5)] sm:text-7xl">
            <Picture
              src={`/images/countries/${country}/${data.flag}`}
              alt=""
              width={56}
              height={38}
              className="h-8 w-auto rounded-md shadow-lg sm:h-11"
            />
            {data.name}
          </h1>
          <p className="mt-3 mb-0 text-sm tracking-[0.16em] text-white/80 uppercase">
            {t('episodes', { count: episodes.length })}
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="sr-only">{t('episodesHeading')}</h2>
        <p className="mt-0 mb-10 max-w-2xl text-lg text-muted-foreground">{t('countryIntro', { country: data.name })}</p>
        <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-12 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {episodes.map((e, i) => (
            <li key={e.slug}>
              <EpisodeCard
                href={localeHref(lng, `/destinations/${country}/${e.slug}`)}
                title={episodeTitle(e.title, data.name)}
                subtitle={e.subtitle}
                image={`/images/posters/${e.image}`}
                blurDataURL={e.blurDataURL}
                eyebrow={String(i + 1).padStart(2, '0')}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export async function generateStaticParams() {
  return languages.flatMap((lng) =>
    getCountryFileNames('en').map((file) => ({ lng, country: file.replace(/\.md$/, '') }))
  );
}
