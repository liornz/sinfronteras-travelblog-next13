'use client';

import Picture from '@/components/ui/picture';
import { PlayIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import VideoDialog from './video-dialog';

type Props = {
  youtubeId: string;
  title: string;
  poster: string;
  blurDataURL?: string;
  labels: { play: string; close: string };
  sizes?: string;
  className?: string;
};

/** 16:9 poster with a play button; opens the video in a modal player. */
export default function VideoThumb({ youtubeId, title, poster, blurDataURL, labels, sizes = '(min-width: 1024px) 50vw, 100vw', className }: Props) {
  return (
    <VideoDialog youtubeId={youtubeId} title={title} fallbackPoster={poster} labels={labels}>
      <button
        type="button"
        aria-label={`${labels.play}: ${title}`}
        className={cn(
          'group/thumb relative block aspect-video w-full cursor-pointer overflow-hidden rounded-xl bg-muted shadow-2xl shadow-black/40 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none',
          className
        )}
      >
        <Picture
          src={poster}
          alt={title}
          fill
          sizes={sizes}
          placeholder={blurDataURL ? 'blur' : 'empty'}
          blurDataURL={blurDataURL}
          className="object-cover transition-transform duration-700 group-hover/thumb:scale-105"
        />
        <span className="absolute inset-0 bg-black/10 transition-colors group-hover/thumb:bg-black/30" />
        <span className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-brand-foreground ring-8 ring-brand/25 transition-transform duration-300 group-hover/thumb:scale-110">
          <PlayIcon className="ml-1 size-7 fill-current" />
        </span>
      </button>
    </VideoDialog>
  );
}
