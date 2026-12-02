'use client';

import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import YouTubeFacade from './youtube-facade';

type Props = {
  youtubeId: string;
  title: string;
  fallbackPoster?: string;
  labels: { play: string; close: string };
  /** The clickable thumbnail/card. */
  children: React.ReactNode;
};

/** Opens a YouTube video in a modal player (Esc / close button / click outside to dismiss). */
export default function VideoDialog({ youtubeId, title, fallbackPoster, labels, children }: Props) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent closeLabel={labels.close}>
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{title}</DialogDescription>
        <YouTubeFacade
          youtubeId={youtubeId}
          title={title}
          fallbackPoster={fallbackPoster}
          playLabel={labels.play}
          autoStart
        />
      </DialogContent>
    </Dialog>
  );
}
