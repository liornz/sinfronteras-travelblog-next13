'use client';

import { useState } from 'react';
import Picture from '@/components/ui/picture';
import { PlayIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  youtubeId: string;
  title: string;
  /** Local poster: shown on phones (small AVIF instead of YouTube's ~200 KB JPG) and when YouTube has no maxres thumbnail. */
  fallbackPoster?: string;
  /** Start with the player loaded (e.g. inside a dialog the visitor just opened). */
  autoStart?: boolean;
  /** Preload the poster (LCP hero). */
  preload?: boolean;
  playLabel: string;
  sizes?: string;
  className?: string;
};

/**
 * Click-to-load YouTube embed: shows the thumbnail and a play button, and only loads the
 * (heavy, cookie-setting) player iframe from youtube-nocookie.com once the visitor asks for it.
 */
export default function YouTubeFacade({
  youtubeId,
  title,
  fallbackPoster,
  autoStart = false,
  preload = false,
  playLabel,
  sizes = '(min-width: 1280px) 1152px, 100vw',
  className,
}: Props) {
  const [playing, setPlaying] = useState(autoStart);
  const [ytFailed, setYtFailed] = useState(false);
  const ytPoster = `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`;
  // Local posters are only ~670px wide: fine on phones, too soft for the desktop player.
  const wide = fallbackPoster && !ytFailed ? { media: '(min-width: 768px)', src: ytPoster } : undefined;

  return (
    <div className={cn('relative aspect-video overflow-hidden rounded-xl bg-black shadow-2xl shadow-black/40', className)}>
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`${playLabel}: ${title}`}
          className="group/play absolute inset-0 size-full cursor-pointer focus-visible:outline-none"
        >
          <Picture
            key={wide ? 'art-directed' : 'single'}
            src={fallbackPoster ?? ytPoster}
            wide={wide}
            alt={title}
            fill
            sizes={sizes}
            preload={preload}
            className="object-cover transition-transform duration-700 group-hover/play:scale-[1.02]"
            // Only the YouTube image can fail. With no maxres thumbnail YouTube answers 404 with a
            // 120px grey placeholder that still "loads", so check its size too.
            onError={() => wide && setYtFailed(true)}
            onLoad={(e) => wide && e.currentTarget.naturalWidth <= 120 && setYtFailed(true)}
          />
          <span className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-black/10" />
          <span className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-xl ring-8 ring-brand/25 transition-transform duration-300 group-hover/play:scale-110 group-focus-visible/play:ring-white sm:size-20">
            <PlayIcon className="ml-1 size-7 fill-current sm:size-8" />
          </span>
        </button>
      )}
    </div>
  );
}
