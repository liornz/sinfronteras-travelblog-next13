import type { Metadata } from 'next';
import { useTranslation } from '@/app/i18n';
import { languages } from '@/app/i18n/settings';
import CountryCard from '@/components/destinations/country-card';
import { localeHref, pageAlternates } from '@/lib/utils';
import { getAllCountriesData, getEpisodeCount } from '@/utils/data-utils';

type Props = {
  params: Promise<{ lng: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lng } = await params;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'destinations');
  return { title: `Sin Fronteras - ${t('title')}`, description: t('intro'), alternates: pageAlternates(lng, '/destinations') };
}

export default async function DestinationsPage({ params }: Props) {
  const { lng } = await params;
  // Server-side i18n helper (async function), not a React hook despite its name.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'destinations');
  const countries = getAllCountriesData(lng);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="m-0 font-display text-5xl font-semibold tracking-wide uppercase sm:text-6xl">{t('title')}</h1>
      <p className="mt-3 mb-10 max-w-2xl text-lg text-pretty text-muted-foreground">{t('intro')}</p>
      <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {countries.map((c) => (
          <li key={c.slug}>
            <CountryCard
              href={localeHref(lng, `/destinations/${c.slug}`)}
              name={c.name}
              image={`/images/countries/${c.slug}/${c.image}`}
              blurDataURL={c.blurDataURL}
              flag={`/images/countries/${c.slug}/${c.flag}`}
              meta={t('episodes', { count: getEpisodeCount(c.slug, lng) })}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function generateStaticParams() {
  return languages.map((lng) => ({ lng }));
}
