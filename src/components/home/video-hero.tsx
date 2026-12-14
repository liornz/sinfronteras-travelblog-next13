'use client';

import * as React from 'react';
import Picture from '@/components/ui/picture';

type Props = { children?: React.ReactNode };

// No autoPlay attribute: playback starts from the effect so reduced-motion / data-saver users only get the poster.
export default function VideoHero({ children }: Props) {
  const ref = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (query.matches || saveData) video.pause();
      else video.play().catch(() => {});
    };
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  return (
    <div className="relative isolate overflow-hidden bg-black">
      {/* Optimized poster is the LCP; the video paints over it once playing. */}
      <Picture
        src="/videos/sinfronteras-intro-poster.jpg"
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <video
        ref={ref}
        loop
        muted
        playsInline
        preload="none"
        aria-hidden
        className="absolute inset-0 -z-10 size-full object-cover"
      >
        <source src="/videos/sinfronteras-intro-720.webm" type="video/webm" />
        <source src="/videos/sinfronteras-intro-720.mp4" type="video/mp4" />
      </video>
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-background via-black/45 to-black/30" />
      {children}
    </div>
  );
}
