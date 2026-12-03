import type { Metadata } from 'next';
import Link from 'next/link';
import MarkDown from 'react-markdown';
import { ArrowDownIcon, ArrowRightIcon } from 'lucide-react';
import { useTranslation } from '@/app/i18n';
import CountryCard from '@/components/destinations/country-card';
import FeaturedEpisodes, { type FeaturedItem } from '@/components/home/featured-episodes';
import VideoHero from '@/components/home/video-hero';
import VideoThumb from '@/components/video/video-thumb';
import { Button } from '@/components/ui/button';
import { episodeTitle, localeHref, pageAlternates } from '@/lib/utils';
import { getAboutData, getAllCountriesData, getAllDestinations, getEpisodeCount } from '@/utils/data-utils';
import { languages } from '../i18n/settings';

type Props = {
  params: Promise<{ lng: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lng } = await params;
  return { alternates: pageAlternates(lng, '/') };
}

const INTRO = {
  youtubeId: 'm17_nb2weMU',
  title: 'La vida es un viaje',
  poster: '/images/posters/portada-la-vida-es-un-viaje.jpg',
};

export default async function HomePage({ params }: Props) {
  const { lng } = await params;
  // Server-side i18n helper (async function), not a React hook despite its name.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'common');
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t: tn } = await useTranslation(lng, 'nav');

  const countries = getAllCountriesData(lng).map((c) => ({ ...c, episodes: getEpisodeCount(c.slug, lng) }));
  const totalEpisodes = countries.reduce((sum, c) => sum + c.episodes, 0);
  const countryName = Object.fromEntries(countries.map((c) => [c.slug, c.name]));
  const episodes: (FeaturedItem & { isFeatured: boolean })[] = getAllDestinations(lng).map((e) => {
    const name = countryName[e.countrySlug] ?? e.country;
    return {
      key: `${e.countrySlug}/${e.slug}`,
      country: e.countrySlug,
      href: localeHref(lng, `/destinations/${e.countrySlug}/${e.slug}`),
      title: episodeTitle(e.title, name),
      subtitle: e.subtitle,
      eyebrow: name,
      image: `/images/posters/${e.image}`,
      blurDataURL: e.blurDataURL,
      isFeatured: e.isFeatured === true,
    };
  });
  const featured = episodes.filter((e) => e.isFeatured).slice(0, 3);
  const { greeting, bio } = getAboutData(lng);
  const videoLabels = { play: t('play'), close: t('close') };

  return (
    <>
      {/* Full-bleed under the transparent header */}
      <div className="-mt-(--header-height)">
        <VideoHero>
          <div className="mx-auto flex min-h-[78svh] max-w-7xl flex-col justify-end px-4 pt-32 pb-14 sm:px-6 md:min-h-[90svh] md:pb-20 lg:px-8">
            <p className="m-0 text-xs font-medium tracking-[0.24em] text-brand uppercase">{t('heroEyebrow')}</p>
            <h1 className="mt-3 mb-0 max-w-4xl font-display text-5xl leading-[0.95] font-semibold tracking-wide text-balance text-white uppercase [text-shadow:0_2px_24px_rgb(0_0_0/0.5)] sm:text-7xl lg:text-8xl">
              {t('heroTitle')}
            </h1>
            <p className="mt-5 mb-0 max-w-xl text-lg text-pretty text-white/85 [text-shadow:0_1px_12px_rgb(0_0_0/0.6)]">
              {t('heroSubtitle')}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href="#destinations">
                  {t('explore')}
                  <ArrowDownIcon />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 bg-black/20 text-white backdrop-blur hover:bg-white/10">
                <Link href="#about">{t('about')}</Link>
              </Button>
            </div>
          </div>
        </VideoHero>
      </div>

      {/* Destinations */}
      <section id="destinations" aria-labelledby="destinations-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="destinations-title" className="m-0 font-display text-4xl font-medium tracking-wide uppercase sm:text-5xl">
              {t('select')}
            </h2>
            <p className="mt-2 mb-0 text-muted-foreground">
              {t('selectSub', { countries: countries.length, episodes: totalEpisodes })}
            </p>
          </div>
          <Link
            href={localeHref(lng, '/destinations')}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-brand"
          >
            {tn('viewAll')}
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>
        <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((c) => (
            <li key={c.slug}>
              <CountryCard
                href={localeHref(lng, `/destinations/${c.slug}`)}
                name={c.name}
                image={`/images/countries/${c.slug}/${c.image}`}
                blurDataURL={c.blurDataURL}
                flag={`/images/countries/${c.slug}/${c.flag}`}
                meta={tn('episodes', { count: c.episodes })}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* Featured episodes */}
      {featured.length > 0 && (
        <section aria-labelledby="featured-title" className="border-y bg-black/25">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <h2 id="featured-title" className="m-0 font-display text-4xl font-medium tracking-wide uppercase sm:text-5xl">
              {t('featured')}
            </h2>
            <p className="mt-2 mb-10 text-muted-foreground">{t('featuredSub')}</p>
            <FeaturedEpisodes episodes={episodes} initial={featured} />
          </div>
        </section>
      )}

      {/* About */}
      <section id="about" aria-labelledby="about-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 id="about-title" className="m-0 font-display text-4xl font-medium tracking-wide uppercase sm:text-5xl">
              {t('about')}
            </h2>
            {greeting && <p className="mt-6 mb-0 font-display text-2xl tracking-wide text-brand">{greeting}</p>}
            <div className="mt-5 flex max-w-[62ch] flex-col gap-5 text-lg leading-relaxed text-foreground/85 [&_strong]:font-semibold [&_strong]:text-foreground">
              <MarkDown components={{ p: ({ children }) => <p className="m-0">{children}</p> }}>{bio}</MarkDown>
            </div>
          </div>
          <div>
            <VideoThumb
              youtubeId={INTRO.youtubeId}
              title={INTRO.title}
              poster={INTRO.poster}
              labels={videoLabels}
            />
            <p className="mt-3 mb-0 text-center text-sm text-muted-foreground">{t('watchIntro')}</p>
          </div>
        </div>
      </section>
    </>
  );
}

export async function generateStaticParams() {
  return languages.map((lng) => ({ lng }));
}
