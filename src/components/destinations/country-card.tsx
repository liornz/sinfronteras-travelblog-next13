import Picture from '@/components/ui/picture';
import Link from 'next/link';
import { ArrowUpRightIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  href: string;
  name: string;
  image: string;
  blurDataURL?: string;
  flag: string;
  /** e.g. "7 episodes" */
  meta: string;
  sizes?: string;
  className?: string;
};

/** Country tile: photo with flag, name and episode count over a gradient. */
export default function CountryCard({
  href,
  name,
  image,
  blurDataURL,
  flag,
  meta,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  className,
}: Props) {
  return (
    <Link
      href={href}
      className={cn(
        'group/country relative block aspect-4/3 overflow-hidden rounded-xl bg-muted outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background',
        className
      )}
    >
      <Picture
        src={image}
        alt={name}
        fill
        sizes={sizes}
        placeholder={blurDataURL ? 'blur' : 'empty'}
        blurDataURL={blurDataURL}
        className="object-cover transition-transform duration-700 ease-out group-hover/country:scale-105"
      />
      <span className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
        <span>
          <span className="flex items-center gap-2.5 font-display text-3xl leading-none font-medium tracking-wide text-white uppercase">
            <Picture src={flag} alt="" width={28} height={19} className="h-4.5 w-auto rounded-[3px] shadow" />
            {name}
          </span>
          <span className="mt-2 block text-xs tracking-[0.16em] text-white/75 uppercase">{meta}</span>
        </span>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors duration-300 group-hover/country:bg-brand group-hover/country:text-brand-foreground">
          <ArrowUpRightIcon className="size-5" />
        </span>
      </span>
    </Link>
  );
}
