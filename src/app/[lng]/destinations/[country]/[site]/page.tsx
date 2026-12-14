import type { Metadata } from 'next';
import { excerpt } from '@/lib/excerpt';
import Picture from '@/components/ui/picture';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import MarkDown from 'react-markdown';
import { ArrowLeftIcon, ArrowRightIcon, ChevronRightIcon, MapPinIcon } from 'lucide-react';
import { FaYoutube } from 'react-icons/fa';
import { useTranslation } from '@/app/i18n';
import { languages } from '@/app/i18n/settings';
import CommentsSection from '@/components/comments/comments-section';
import EpisodeCard from '@/components/destinations/episode-card';
import EpisodeMap from '@/components/episode/episode-map';
import YouTubeFacade from '@/components/video/youtube-facade';
import { Button } from '@/components/ui/button';
import { episodeTitle, localeHref, pageAlternates } from '@/lib/utils';
import { BLOG_ID, JsonLd, PERSON_ID, abs, breadcrumbs } from '@/lib/json-ld';

/** "Bagan (Myanmar) – A place to spread your wings": place + country first, for search. */
function seoTitle(title: string, countryName: string, subtitle?: string) {
  const place = episodeTitle(title, countryName);
  const where = place.toLowerCase().includes(countryName.toLowerCase()) ? place : `${place} (${countryName})`;
  return subtitle ? `${where} – ${subtitle}` : where;
}
import {
  getCountryFileData,
  getCountryFileNames,
  getDestinationsPerCountry,
  getFileData,
  getFileNamesPerCountry,
  siteExists,
} from '@/utils/data-utils';

// Re-render hourly so comments stay current even if the DB was down during the build.
export const revalidate = 3600;

type Props = {
  params: Promise<{ lng: string; country: string; site: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, site, lng } = await params;
  if (!siteExists(country, lng, site)) notFound();
  const siteData = getFileData(country, lng, site);
  const title = seoTitle(siteData.title, getCountryFileData(country, lng).name, siteData.subtitle);
  const description = excerpt(siteData.content) || siteData.subtitle || `Sin Fronteras Travel Blog - ${siteData.title}`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      ...(siteData.uploadDate && { publishedTime: siteData.uploadDate }),
      images: [`https://i.ytimg.com/vi/${siteData.youtubeId}/maxresdefault.jpg`],
      videos: [{ url: `https://www.youtube.com/embed/${siteData.youtubeId}` }],
    },
    alternates: pageAlternates(lng, `/destinations/${country}/${site}`),
  };
}

export default async function EpisodePage({ params }: Props) {
  const { lng, country, site } = await params;
  if (!siteExists(country, lng, site)) notFound();
  // Server-side i18n helper (async function), not a React hook despite its name.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'destination');
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t: tn } = await useTranslation(lng, 'nav');

  const episode = getFileData(country, lng, site);
  const countryData = getCountryFileData(country, lng);
  const countryName = countryData.name;
  const episodes = getDestinationsPerCountry(country, lng);
  const index = episodes.findIndex((e) => e.slug === site);
  const prev = index > 0 ? episodes[index - 1] : undefined;
  const next = index < episodes.length - 1 ? episodes[index + 1] : undefined;
  const others = episodes.filter((e) => e.slug !== site);
  const title = episodeTitle(episode.title, countryName);
  const href = (slug: string) => localeHref(lng, `/destinations/${country}/${slug}`);
  const poster = (image: string) => `/images/posters/${image}`;

  const pageUrl = abs(href(site));
  const description = excerpt(episode.content, 300) || episode.subtitle || title;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${pageUrl}#post`,
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        headline: seoTitle(episode.title, countryName, episode.subtitle),
        description,
        inLanguage: lng,
        image: [abs(poster(episode.image)), `https://i.ytimg.com/vi/${episode.youtubeId}/maxresdefault.jpg`],
        ...(episode.uploadDate && { datePublished: episode.uploadDate }),
        author: { '@id': PERSON_ID },
        publisher: { '@id': PERSON_ID },
        isPartOf: { '@id': BLOG_ID },
        contentLocation: {
          '@type': 'Place',
          name: `${title}, ${countryName}`,
          ...(episode.location && {
            geo: { '@type': 'GeoCoordinates', latitude: episode.location.lat, longitude: episode.location.lng },
          }),
        },
        video: {
          '@type': 'VideoObject',
          name: episode.subtitle ? `${title} – ${episode.subtitle}` : title,
          description,
          thumbnailUrl: [abs(poster(episode.image)), `https://i.ytimg.com/vi/${episode.youtubeId}/maxresdefault.jpg`],
          ...(episode.uploadDate && { uploadDate: episode.uploadDate }),
          ...(episode.duration && { duration: episode.duration }),
          embedUrl: `https://www.youtube.com/embed/${episode.youtubeId}`,
          url: `https://www.youtube.com/watch?v=${episode.youtubeId}`,
        },
      },
      breadcrumbs(lng, [
        [tn('destinations'), '/destinations'],
        [countryName, `/destinations/${country}`],
        [title, `/destinations/${country}/${site}`],
      ]),
    ],
  };

  return (
    <article>
      <JsonLd data={ld} />
      {/* Hero: breadcrumb, title, player */}
      <header className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0 -z-10">
          {/* Heavily blurred, so a ~5 KB 256px file looks the same as a full-size one. */}
          <Picture src={poster(episode.image)} alt="" fill preload sizes="128px" className="scale-110 object-cover opacity-25 blur-2xl" />
          <div className="absolute inset-0 bg-linear-to-b from-background/40 via-background/70 to-background" />
        </div>
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6 sm:pt-12 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
              <li>
                <Link href={localeHref(lng, '/destinations')} className="transition-colors hover:text-brand">
                  {tn('destinations')}
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRightIcon className="size-3.5" />
              </li>
              <li>
                <Link
                  href={localeHref(lng, `/destinations/${country}`)}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-brand"
                >
                  <Picture
                    src={`/images/countries/${country}/${countryData.flag}`}
                    alt=""
                    width={16}
                    height={11}
                    className="h-2.5 w-auto rounded-[2px]"
                  />
                  {countryName}
                </Link>
              </li>
            </ol>
          </nav>
          <h1 className="m-0 font-display text-4xl leading-[1.05] font-semibold tracking-wide text-balance uppercase sm:text-6xl">
            {title}
          </h1>
          {episode.subtitle && (
            <p className="mt-3 mb-0 max-w-3xl text-lg text-pretty text-muted-foreground sm:text-xl">{episode.subtitle}</p>
          )}
          <YouTubeFacade
            youtubeId={episode.youtubeId}
            title={episode.title}
            fallbackPoster={poster(episode.image)}
            playLabel={t('play')}
            preload
            className="mt-8"
          />
        </div>
      </header>

      {/* Body: description + side panel */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 pb-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:px-8">
        <section aria-labelledby="about-title">
          <h2
            id="about-title"
            className="m-0 mb-4 text-xs font-medium tracking-[0.18em] text-brand uppercase"
          >
            {t('title')}
          </h2>
          <div className="max-w-[68ch] text-lg leading-relaxed text-foreground/85 [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_p]:mt-0 [&_p]:mb-5">
            <MarkDown>{episode.content}</MarkDown>
          </div>
        </section>

        <div className="lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:self-start">
          <div className="rounded-xl border bg-card p-3">
            <EpisodeMap
              location={episode.location}
              zoom={episode.zoom}
              googleApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string}
              fallback={t('mapFallback')}
            />
            <p className="mx-1 mt-3 mb-1 flex items-center gap-2 text-sm text-muted-foreground">
              <MapPinIcon className="size-4 text-brand" aria-hidden />
              {t('location')}: {title}, {countryName}
            </p>
          </div>
          <Button asChild variant="outline" className="mt-3 w-full">
            <a href={`https://www.youtube.com/watch?v=${episode.youtubeId}`} target="_blank" rel="noreferrer">
              <FaYoutube className="text-[#ff0033]" aria-hidden />
              {t('watchOnYoutube')}
            </a>
          </Button>
        </div>
      </div>

      {/* Prev / next within the country */}
      {(prev || next) && (
        <nav aria-label={t('allEpisodes')} className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-3 border-y py-6 sm:grid-cols-2">
            {prev ? (
              <Link href={href(prev.slug)} rel="prev" className="group/nav flex items-center gap-4 rounded-lg p-2 transition-colors hover:bg-accent">
                <ArrowLeftIcon className="size-5 shrink-0 text-brand transition-transform group-hover/nav:-translate-x-1" />
                <span className="min-w-0">
                  <span className="block text-xs tracking-[0.14em] text-muted-foreground uppercase">{t('previous')}</span>
                  <span className="block truncate font-display text-lg tracking-wide uppercase">
                    {episodeTitle(prev.title, countryName)}
                  </span>
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link
                href={href(next.slug)}
                rel="next"
                className="group/nav flex items-center justify-end gap-4 rounded-lg p-2 text-right transition-colors hover:bg-accent"
              >
                <span className="min-w-0">
                  <span className="block text-xs tracking-[0.14em] text-muted-foreground uppercase">{t('next')}</span>
                  <span className="block truncate font-display text-lg tracking-wide uppercase">
                    {episodeTitle(next.title, countryName)}
                  </span>
                </span>
                <ArrowRightIcon className="size-5 shrink-0 text-brand transition-transform group-hover/nav:translate-x-1" />
              </Link>
            )}
          </div>
        </nav>
      )}

      <CommentsSection lng={lng} countrySlug={country} destinationSlug={site} />

      {/* More from this country */}
      {others.length > 0 && (
        <section aria-labelledby="more-title" className="border-t bg-black/20">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 id="more-title" className="m-0 font-display text-3xl tracking-wide uppercase">
                {t('more', { country: countryName })}
              </h2>
              <Link
                href={localeHref(lng, `/destinations/${country}`)}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-brand"
              >
                {t('allEpisodes')}
                <ArrowRightIcon className="size-4" />
              </Link>
            </div>
            <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {others.slice(0, 6).map((e) => (
                <li key={e.slug}>
                  <EpisodeCard
                    href={href(e.slug)}
                    title={episodeTitle(e.title, countryName)}
                    subtitle={e.subtitle}
                    image={poster(e.image)}
                    blurDataURL={e.blurDataURL}
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}

export async function generateStaticParams() {
  return languages.flatMap((lng) =>
    getCountryFileNames('en').flatMap((file) => {
      const country = file.replace(/\.md$/, '');
      return getFileNamesPerCountry(country, 'en').map((f) => ({ lng, country, site: f.replace(/\.md$/, '') }));
    })
  );
}
