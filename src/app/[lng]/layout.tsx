import { SpeedInsights } from '@vercel/speed-insights/next';
import { dir } from 'i18next';
import type { Metadata, Viewport } from 'next';
import { Inter, Oswald } from 'next/font/google';
import { useTranslation } from '../i18n';
import './globals.css';

import SiteHeader from '@/components/layout/site-header';
import SiteFooter from '@/components/footer/site-footer';
import CookiesProviderWrapper from '@/components/providers/cookies-provider';
import { SerwistProvider } from '@/components/providers/serwist-provider';
import ToastProvider from '@/components/providers/toast-provider';
import { Toaster } from '@/components/ui/sonner';
import { getAllCountriesData, getFileNamesPerCountry } from '@/utils/data-utils';
import '../../../styles/globals.scss';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const oswald = Oswald({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-oswald', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
    return {
        metadataBase: new URL('https://sinfronteras-travelblog.com/'),
        title: 'Sin Fronteras - Video Travel Blog',
        description:
            'An Inspiring Video Travel Blog. I would like to inspire you and share with you my passion for culture and people from all over the world',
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
    return (
        <html lang={lng} dir={dir(lng)} className={`${inter.variable} ${oswald.variable}`} suppressHydrationWarning>
            <body className="flex min-h-dvh flex-col">
                <SerwistProvider>
                    {/* react-cookie 8: useCookies needs a provider */}
                    <CookiesProviderWrapper>
                        <a
                            href="#main"
                            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:text-brand-foreground focus:shadow-lg"
                        >
                            {t('skipToContent')}
                        </a>
                        <SiteHeader lng={lng} countries={navCountries} />
                        <main id="main" tabIndex={-1} className="relative flex-1 pt-(--header-height) focus:outline-none">
                            {children}
                        </main>
                        <SiteFooter lng={lng} />
                        {/* react-toastify stays until the comments/contact forms move to sonner (phase 3). */}
                        <ToastProvider />
                        <Toaster />
                    </CookiesProviderWrapper>
                    <SpeedInsights />
                </SerwistProvider>
            </body>
        </html>
    );
}
