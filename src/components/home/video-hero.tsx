'use client';

import * as React from 'react';
import Picture from '@/components/ui/picture';

type Props = { children?: React.ReactNode };

// The optimized poster is the page's main image (preloaded). The video (several MB) is only
// fetched after the page has loaded, so it doesn't slow the poster down, and not at all with
// reduced motion or Data Saver; it fades in over the poster once it plays.
// No autoPlay attribute: playback starts from the effect.
export default function VideoHero({ children }: Props) {
  const ref = React.useRef<HTMLVideoElement>(null);
  const [load, setLoad] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);

  React.useEffect(() => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let idle = 0;
    const start = () => {
      idle = window.requestIdleCallback?.(() => setLoad(true), { timeout: 2000 }) ?? window.setTimeout(() => setLoad(true), 0);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  React.useEffect(() => {
    const video = ref.current;
    if (!load || !video) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (query.matches) video.pause();
      else video.play().catch(() => {});
    };
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, [load]);

  return (
    <div className="relative isolate overflow-hidden bg-black">
      <Picture
        src="/videos/sinfronteras-intro-poster.jpg"
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-10 object-cover"
      />
      {load && (
        <video
          ref={ref}
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden
          onPlaying={() => setPlaying(true)}
          // 1px short of the poster: Chrome only takes a later paint as the new LCP if it's larger,
          // and sub-pixel rounding could otherwise make the video a few px² bigger than the poster.
          className={`absolute inset-x-0 top-0 -z-10 h-[calc(100%-1px)] w-full object-cover transition-opacity duration-700 ${playing ? 'opacity-100' : 'opacity-0'}`}
        >
          <source src="/videos/sinfronteras-intro-720.webm" type="video/webm" />
          <source src="/videos/sinfronteras-intro-720.mp4" type="video/mp4" />
        </video>
      )}
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-background via-black/45 to-black/30" />
      {children}
    </div>
  );
}
