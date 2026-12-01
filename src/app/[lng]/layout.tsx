import { SpeedInsights } from '@vercel/speed-insights/next';
import { dir } from 'i18next';
import type { Metadata, Viewport } from 'next';
import { Lato } from 'next/font/google';
import './preflight.css';
import './globals.css';

import Footer from '@/old_components/footer/footer';
import SideDrawer from '@/old_components/layout/sideDrawer';
import CookiesProviderWrapper from '@/components/providers/cookies-provider';
import { SerwistProvider } from '@/components/providers/serwist-provider';
import { getAllCountriesData } from '@/utils/data-utils';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../../../styles/globals.scss';

const lato = Lato({ subsets: ['latin'], weight: ['400', '700'] });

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
    themeColor: 'black',
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
    maximumScale: 1,
};

type RootLayoutProps = {
    children: React.ReactNode;
    params: Promise<{ lng: string }>;
};

const drawerWidth = 240;

export default async function RootLayout({ children, params }: RootLayoutProps) {
    const { lng } = await params;
    const countries = getAllCountriesData(lng);
    const countriesData = countries.map((country) => ({ name: country.name, slug: country.slug }));
    return (
        <html lang={lng} dir={dir(lng)} suppressHydrationWarning>
            <body className={lato.className}>
                <SerwistProvider>
                    {/* react-cookie 8: useCookies needs a provider */}
                    <CookiesProviderWrapper>
                        <SideDrawer lng={lng} countriesData={countriesData} drawerWidth={drawerWidth}>
                            {children}
                        </SideDrawer>
                        <Footer drawerWidth={drawerWidth} lng={lng} />
                        <ToastContainer />
                    </CookiesProviderWrapper>
                    <SpeedInsights />
                </SerwistProvider>
            </body>
        </html>
    );
}
