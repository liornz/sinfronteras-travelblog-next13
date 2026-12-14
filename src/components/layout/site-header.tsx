'use client';

import * as React from 'react';
import Picture from '@/components/ui/picture';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRightIcon, MenuIcon } from 'lucide-react';
import { createT, type Messages } from '@/app/i18n/t';
import { cn, localeHref } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import Brand from './brand';
import ShareButton from './share-button';
import LanguageSwitcher from './language-switcher';
import SocialLinks from './social-links';

export type NavCountry = { name: string; slug: string; image: string; flag: string; episodes: number };

type Props = {
  lng: string;
  countries: NavCountry[];
  /** 'nav' namespace strings, loaded on the server. */
  messages: Messages;
};

const countryImage = (c: NavCountry) => `/images/countries/${c.slug}/${c.image}`;
const countryFlag = (c: NavCountry) => `/images/countries/${c.slug}/${c.flag}`;
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Hide on scroll down, reveal on scroll up; `scrolled` once off the very top. */
function useScrollState() {
  const [state, setState] = React.useState({ scrolled: false, hidden: false });
  React.useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      setState((prev) => {
        const scrolled = y > 8;
        // Small threshold so tiny scroll jitter doesn't flicker the header.
        const hidden = y < 120 ? false : delta > 4 ? true : delta < -4 ? false : prev.hidden;
        return prev.scrolled === scrolled && prev.hidden === hidden ? prev : { scrolled, hidden };
      });
      lastY = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return state;
}

export default function SiteHeader({ lng, countries, messages }: Props) {
  const t = createT(messages);
  const pathname = usePathname();
  const { scrolled, hidden } = useScrollState();
  const [menuOpen, setMenuOpen] = React.useState(false);

  // Close the mobile menu after any navigation (incl. language switch, back/forward).
  const [lastPath, setLastPath] = React.useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  // Home (video) and country pages (photo hero) open full-bleed: float the header over them until scrolled.
  const hasHero = pathname === `/${lng}` || new RegExp(`^/${lng}/destinations/[^/]+/?$`).test(pathname);
  const overHero = hasHero && !scrolled;

  const isActive = (path: string) => {
    const href = localeHref(lng, path);
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navLinkClass = (active: boolean) =>
    cn(
      'relative inline-flex h-10 items-center px-3 text-[0.8rem] font-medium uppercase tracking-[0.16em] transition-colors outline-none',
      'after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform after:duration-300',
      'hover:after:scale-x-100 focus-visible:after:scale-x-100 data-[state=open]:after:scale-x-100',
      active ? 'text-foreground after:scale-x-100' : 'text-foreground/70 hover:text-foreground'
    );

  const primaryLinks = [{ path: '/contact', label: t('contact') }];
  const episodesLabel = (n: number) => t('episodes', { count: n });

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 h-(--header-height) transition-[transform,background-color,border-color] duration-300',
        overHero
          ? 'border-b border-transparent bg-linear-to-b from-black/75 via-black/35 to-transparent [text-shadow:0_1px_8px_rgb(0_0_0/0.5)]'
          : 'border-b bg-background/80 backdrop-blur-md',
        hidden && !menuOpen && '-translate-y-full'
      )}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Brand lng={lng} />

        {/* Desktop */}
        <div className="hidden items-center gap-5 md:ml-auto md:flex">
          <NavigationMenu aria-label={t('mainNav')}>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger className={navLinkClass(isActive('/destinations'))}>
                  {t('destinations')}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-[min(36rem,calc(100vw-2rem))] p-3">
                    <ul className="m-0 grid list-none grid-cols-2 gap-1.5 p-0">
                      {countries.map((c) => (
                        <li key={c.slug}>
                          <NavigationMenuLink asChild active={isActive(`/destinations/${c.slug}`)}>
                            <Link
                              href={localeHref(lng, `/destinations/${c.slug}`)}
                              className="group/c flex items-center gap-3 rounded-lg p-2 transition-colors outline-none hover:bg-accent focus-visible:bg-accent data-active:bg-accent"
                            >
                              <span className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                                <Picture
                                  src={countryImage(c)}
                                  alt=""
                                  fill
                                  sizes="56px"
                                  className="object-cover transition-transform duration-500 group-hover/c:scale-110"
                                />
                              </span>
                              <span className="min-w-0">
                                <span className="flex items-center gap-2 font-display text-lg leading-tight tracking-wide uppercase">
                                  <Picture
                                    src={countryFlag(c)}
                                    alt=""
                                    width={18}
                                    height={12}
                                    className="h-3 w-auto rounded-[2px]"
                                  />
                                  {capitalize(c.name)}
                                </span>
                                <span className="text-xs text-muted-foreground">{episodesLabel(c.episodes)}</span>
                              </span>
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                    <NavigationMenuLink asChild>
                      <Link
                        href={localeHref(lng, '/destinations')}
                        className="mt-2 flex items-center justify-between border-t px-3 pt-3 pb-1 text-sm text-muted-foreground transition-colors outline-none hover:text-brand focus-visible:text-brand"
                      >
                        {t('viewAll')}
                        <ArrowRightIcon className="size-4" />
                      </Link>
                    </NavigationMenuLink>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              {primaryLinks.map(({ path, label }) => (
                <NavigationMenuItem key={path}>
                  <NavigationMenuLink asChild active={isActive(path)}>
                    <Link href={localeHref(lng, path)} className={navLinkClass(isActive(path))}>
                      {label}
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
          <span aria-hidden className="h-5 w-px bg-white/20" />
          <LanguageSwitcher lng={lng} label={t('language')} inverted={overHero} />
        </div>

        {/* All screens */}
        <ShareButton
          labels={{
            share: t('share'),
            shareVia: t('shareVia'),
            copyLink: t('copyLink'),
            copied: t('linkCopied'),
            qrCode: t('qrCode'),
            qr: { title: t('qrCode'), hint: t('qrHint'), download: t('download'), close: t('close') },
          }}
          className="ml-auto md:-mr-2 md:ml-1 lg:ml-3"
        />

        {/* Mobile */}
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon-lg" aria-label={t('openMenu')} className="-mr-2 md:hidden">
              <MenuIcon className="size-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" closeLabel={t('closeMenu')} className="gap-0 overflow-y-auto">
            <SheetTitle className="sr-only">{t('menu')}</SheetTitle>
            <SheetDescription className="sr-only">{t('mainNav')}</SheetDescription>
            <div className="flex h-(--header-height) shrink-0 items-center px-4">
              <Brand lng={lng} height={48} onClick={() => setMenuOpen(false)} />
            </div>

            <nav aria-label={t('mainNav')} className="flex flex-1 flex-col px-4 pt-4 pb-6">
              <SheetClose asChild>
                <Link
                  href={localeHref(lng, '/destinations')}
                  aria-current={pathname === localeHref(lng, '/destinations') ? 'page' : undefined}
                  className="flex items-baseline justify-between border-b py-3 font-display text-3xl tracking-wide uppercase"
                >
                  {t('destinations')}
                  <span className="font-sans text-xs tracking-[0.16em] text-muted-foreground">{t('viewAllShort')}</span>
                </Link>
              </SheetClose>
              <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 py-4">
                {countries.map((c) => {
                  const active = isActive(`/destinations/${c.slug}`);
                  return (
                    <li key={c.slug}>
                      <SheetClose asChild>
                        <Link
                          href={localeHref(lng, `/destinations/${c.slug}`)}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'group/c relative block aspect-4/3 overflow-hidden rounded-lg bg-muted',
                            active && 'ring-2 ring-brand ring-offset-2 ring-offset-background'
                          )}
                        >
                          <Picture
                            src={countryImage(c)}
                            alt=""
                            fill
                            sizes="(max-width: 640px) 45vw, 180px"
                            className="object-cover transition-transform duration-500 group-active/c:scale-105"
                          />
                          <span className="absolute inset-0 bg-linear-to-t from-black/80 via-black/15 to-transparent" />
                          <span className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 p-2.5 font-display text-base leading-tight tracking-wide text-white uppercase">
                            <Picture src={countryFlag(c)} alt="" width={16} height={11} className="h-2.5 w-auto rounded-[2px]" />
                            {capitalize(c.name)}
                          </span>
                        </Link>
                      </SheetClose>
                    </li>
                  );
                })}
              </ul>
              {primaryLinks.map(({ path, label }) => (
                <SheetClose asChild key={path}>
                  <Link
                    href={localeHref(lng, path)}
                    aria-current={isActive(path) ? 'page' : undefined}
                    className={cn(
                      'border-b py-3 font-display text-3xl tracking-wide uppercase transition-colors',
                      isActive(path) ? 'text-brand' : 'text-foreground/85'
                    )}
                  >
                    {label}
                  </Link>
                </SheetClose>
              ))}

              <div className="mt-auto flex items-center justify-between pt-8">
                <LanguageSwitcher lng={lng} label={t('language')} className="text-sm" />
                <SocialLinks />
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
