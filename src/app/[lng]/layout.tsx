import { getMessages } from '@/app/i18n/messages';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { dir } from 'i18next';
import type { Metadata, Viewport } from 'next';
import { Inter, Oswald } from 'next/font/google';
import { useTranslation } from '../i18n';
import './globals.css';

import SiteHeader from '@/components/layout/site-header';
import SiteFooter from '@/components/footer/site-footer';
import { SerwistProvider } from '@/components/providers/serwist-provider';
import { Toaster } from '@/components/ui/sonner';
import { getAllCountriesData, getFileNamesPerCountry } from '@/utils/data-utils';
import { SITE_URL } from '@/lib/utils';
import { BLOG_ID, JsonLd, PERSON_ID, WEBSITE_ID, abs } from '@/lib/json-ld';
import { socialLinks } from '@/components/layout/social-links';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const oswald = Oswald({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-oswald', display: 'swap' });

export async function generateMetadata({ params }: { params: Promise<{ lng: string }> }): Promise<Metadata> {
    const { lng } = await params;
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { t } = await useTranslation(lng, 'common');
    return {
        metadataBase: new URL(SITE_URL),
        title: { default: `Sin Fronteras - ${t('heroEyebrow')}`, template: '%s | Sin Fronteras' },
        description: t('heroSubtitle'),
        openGraph: {
            siteName: 'Sin Fronteras',
            type: 'website',
            locale: lng === 'es' ? 'es_ES' : 'en_US',
            alternateLocale: lng === 'es' ? 'en_US' : 'es_ES',
        },
        twitter: { card: 'summary_large_image' },
        verification: {
            google: 'l0w2h2JQOHdnGVdvB0UqUOHAon8XxS24IlkTFJOqXN0',
        },
        formatDetection: {
            telephone: false,
        },
        manifest: '/manifest.json',
    };
}

export const viewport: Viewport = {
    themeColor: '#121110',
    colorScheme: 'dark',
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
};

type RootLayoutProps = {
    children: React.ReactNode;
    params: Promise<{ lng: string }>;
};

export default async function RootLayout({ children, params }: RootLayoutProps) {
    const { lng } = await params;
    // Server-side i18n helper (async function), not a React hook despite its name.
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { t } = await useTranslation(lng, 'nav');
    const navCountries = getAllCountriesData(lng).map((c) => ({
        name: c.name,
        slug: c.slug,
        image: c.image,
        flag: c.flag,
        episodes: getFileNamesPerCountry(c.slug, lng).length,
    }));
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { t: tc } = await useTranslation(lng, 'common');
    const siteLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebSite',
                '@id': WEBSITE_ID,
                url: SITE_URL,
                name: 'Sin Fronteras',
                description: tc('heroSubtitle'),
                inLanguage: ['en', 'es'],
                publisher: { '@id': PERSON_ID },
            },
            {
                '@type': 'Blog',
                '@id': BLOG_ID,
                url: abs(`/${lng}`),
                name: `Sin Fronteras - ${tc('heroEyebrow')}`,
                inLanguage: lng,
                author: { '@id': PERSON_ID },
                sameAs: socialLinks.filter((l) => l.name !== 'Facebook').map((l) => l.href),
            },
            {
                '@type': 'Person',
                '@id': PERSON_ID,
                name: 'Victor Alaluf',
                url: 'https://www.victoralaluf.com',
                sameAs: [
                    'https://www.victoralaluf.com',
                    'https://www.facebook.com/victor.alaluf',
                    'https://www.instagram.com/victoralalufart/',
                ],
            },
        ],
    };
    return (
        <html lang={lng} dir={dir(lng)} className={`${inter.variable} ${oswald.variable}`} suppressHydrationWarning>
            <body className="flex min-h-dvh flex-col">
                <SerwistProvider>
                        <a
                            href="#main"
                            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:text-brand-foreground focus:shadow-lg"
                        >
                            {t('skipToContent')}
                        </a>
                        <SiteHeader lng={lng} countries={navCountries} messages={await getMessages(lng, 'nav')} />
                        <main id="main" tabIndex={-1} className="relative flex-1 pt-(--header-height) focus:outline-none">
                            {children}
                        </main>
                        <SiteFooter lng={lng} />
                        <Toaster />
                    <SpeedInsights />
                    <JsonLd data={siteLd} />
                </SerwistProvider>
            </body>
        </html>
    );
}
