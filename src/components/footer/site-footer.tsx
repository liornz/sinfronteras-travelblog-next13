import Image from 'next/image';
import Link from 'next/link';
import { MailIcon } from 'lucide-react';
import { useTranslation } from '@/app/i18n';
import { localeHref } from '@/lib/utils';
import Brand from '@/components/layout/brand';
import SocialLinks from '@/components/layout/social-links';
import { getMessages } from '@/app/i18n/messages';
import NewsletterForm from '@/components/forms/newsletter-form';
import victorAlaluf from '../../../public/images/logo/victoralaluf.png';

const EMAIL = 'travelblogsinfronteras@gmail.com';

export default async function SiteFooter({ lng }: { lng: string }) {
  // Server-side i18n helper (async function), not a React hook despite its name.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'footer');
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t: tn } = await useTranslation(lng, 'nav');

  const links = [
    { path: '/destinations', label: tn('destinations') },
    { path: '/contact', label: tn('contact') },
  ];

  return (
    <footer className="border-t bg-black/40 text-sm">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_0.8fr_1.4fr] lg:px-8">
        <div>
          <Brand lng={lng} height={48} />
          <p className="mt-3 mb-0 font-display text-lg tracking-wide text-brand uppercase">{t('logo-subtitle')}</p>
          <a
            href={`mailto:${EMAIL}`}
            className="mt-4 inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <MailIcon className="size-4" aria-hidden />
            {EMAIL}
          </a>
          <SocialLinks className="mt-4 -ml-3" />
        </div>

        <nav aria-label={tn('footerNav')}>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {links.map(({ path, label }) => (
              <li key={path}>
                <Link
                  href={localeHref(lng, path)}
                  className="text-xs font-medium tracking-[0.16em] text-foreground/80 uppercase transition-colors hover:text-brand"
                >
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href="https://victoralaluf.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-foreground/80 uppercase transition-colors hover:text-brand"
              >
                <Image src={victorAlaluf} alt="" width={18} height={18} className="size-[18px]" />
                Victor Alaluf Art
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <p className="m-0 font-display text-xl tracking-wide uppercase">{t('newsletter-main')}</p>
          <p className="mt-1.5 mb-0 text-muted-foreground">{t('newsletter-sub')}</p>
          <NewsletterForm messages={await getMessages(lng, 'footer')} />
        </div>
      </div>
      <div className="border-t">
        <p className="mx-auto my-0 max-w-7xl px-4 py-5 text-xs tracking-[0.12em] text-muted-foreground uppercase sm:px-6 lg:px-8">
          © {new Date().getFullYear()} Sin Fronteras · {t('rights')}
        </p>
      </div>
    </footer>
  );
}
