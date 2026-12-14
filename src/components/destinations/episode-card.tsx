import Picture from '@/components/ui/picture';
import Link from 'next/link';
import { PlayIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  href: string;
  title: string;
  subtitle?: string;
  image: string;
  blurDataURL?: string;
  /** Small label above the title (e.g. country). */
  eyebrow?: string;
  sizes?: string;
  className?: string;
};

/** Episode thumbnail card: 16:9 poster with play badge, title and subtitle. */
export default function EpisodeCard({
  href,
  title,
  subtitle,
  image,
  blurDataURL,
  eyebrow,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  className,
}: Props) {
  return (
    <Link
      href={href}
      className={cn(
        'group/ep block rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background',
        className
      )}
    >
      <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
        <Picture
          src={image}
          alt={title}
          fill
          sizes={sizes}
          placeholder={blurDataURL ? 'blur' : 'empty'}
          blurDataURL={blurDataURL}
          className="object-cover transition-transform duration-700 ease-out group-hover/ep:scale-105"
        />
        <span className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover/ep:bg-black/25" />
        <span className="absolute bottom-3 left-3 flex size-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-colors duration-300 group-hover/ep:bg-brand group-hover/ep:text-brand-foreground">
          <PlayIcon className="ml-0.5 size-4 fill-current" />
        </span>
      </div>
      <div className="mt-3">
        {eyebrow && (
          <p className="m-0 text-[0.7rem] font-medium tracking-[0.16em] text-brand uppercase">{eyebrow}</p>
        )}
        <h3 className="m-0 font-display text-xl leading-tight font-medium tracking-wide uppercase transition-colors group-hover/ep:text-brand">
          {title}
        </h3>
        {subtitle && <p className="mt-1 mb-0 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
    </Link>
  );
}
