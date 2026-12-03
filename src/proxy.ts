import { NextRequest, NextResponse } from 'next/server';
import acceptLanguage from 'accept-language';
import { fallbackLng, languages, cookieName } from './app/i18n/settings';

acceptLanguage.languages(languages);

export const config = {
  //   matcher: '/:lng*',
  // Skip API, Next internals, Vercel scripts and any path with a file extension
  // (icons, OG images, robots.txt, sitemap, sw.js, images, videos…) so they aren't redirected to /{lng}/….
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};

// '/en' or '/en/…' (not '/english', '/essentials').
const pathLng = (pathname: string) => languages.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));

export function proxy(req: NextRequest) {
  let lng;
  if (req.cookies.has(cookieName)) lng = acceptLanguage.get(req.cookies.get(cookieName)?.value);
  if (!lng) lng = acceptLanguage.get(req.headers.get('Accept-Language'));
  if (!lng) lng = fallbackLng;

  // Redirect if lng in path is not supported
  const lngInPath = pathLng(req.nextUrl.pathname);
  if (!lngInPath && !req.nextUrl.pathname.startsWith('/_next')) {
    // Clone keeps the query string (utm params etc.).
    const url = req.nextUrl.clone();
    url.pathname = `/${lng}${req.nextUrl.pathname}`;
    return NextResponse.redirect(url);
  }

  // Remember the language of the page being viewed, for the redirect above on later visits.
  const response = NextResponse.next();
  if (lngInPath && req.cookies.get(cookieName)?.value !== lngInPath) response.cookies.set(cookieName, lngInPath, { path: '/' });
  return response;
}
