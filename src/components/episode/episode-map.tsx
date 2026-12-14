// TS 6 no longer auto-loads every @types package: pull in the global `google` namespace explicitly.
/// <reference types="google.maps" />
'use client';
import { useEffect, useRef, useState } from 'react';
import { setOptions, importLibrary } from '@googlemaps/js-api-loader';
import { cn } from '@/lib/utils';

type Props = {
  location: { lat: number; lng: number } | undefined;
  zoom: number;
  googleApiKey: string;
  fallback: string;
  className?: string;
};

// Map ID from Google Cloud (Map Management, "sinfronteras-map", raster). Not secret;
// AdvancedMarkerElement requires a map with a Map ID.
const MAP_ID = 'b0de74bbbae1b2d33e43a71f';

/**
 * Google map with a marker. The Maps JS (~400 KB with tiles) only loads once the page has finished
 * loading and the map is near the viewport, so it never competes with the page's main image.
 */
export default function EpisodeMap({ location, zoom, googleApiKey, fallback, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [pageLoaded, setPageLoaded] = useState(false);
  // Primitives as deps: the location object is new on every render, which used to rebuild the map.
  const lat = location?.lat;
  const lng = location?.lng;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let idle = 0;
    const start = () => {
      idle = window.requestIdleCallback?.(() => setPageLoaded(true), { timeout: 2000 }) ?? window.setTimeout(() => setPageLoaded(true), 0);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  useEffect(() => {
    if (!visible || !pageLoaded || lat === undefined || lng === undefined) return;
    let cancelled = false;
    setOptions({ key: googleApiKey, v: 'weekly' });

    Promise.all([importLibrary('maps'), importLibrary('marker')])
      .then(([{ Map }, { AdvancedMarkerElement }]) => {
        if (cancelled || !ref.current) return;
        const position = { lat, lng };
        const map = new Map(ref.current, {
          center: position,
          zoom,
          mapId: MAP_ID,
          // Uses the Map ID's "Dark mode" style (set in Cloud Console) to match the site.
          colorScheme: 'DARK',
          disableDefaultUI: true,
          zoomControl: true,
          fullscreenControl: true,
        });
        new AdvancedMarkerElement({ map, position });
      })
      .catch((error) => {
        console.error('Google Maps API error:', error);
      });

    return () => {
      cancelled = true;
    };
  }, [visible, pageLoaded, googleApiKey, lat, lng, zoom]);

  return (
    <div
      className={cn(
        'relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-muted p-4 text-center text-sm text-muted-foreground lg:aspect-4/3',
        className
      )}
    >
      {fallback}
      {/* Map fills the box edge to edge; the padded fallback text stays underneath until it paints. */}
      <div ref={ref} className="absolute inset-0" />
    </div>
  );
}
