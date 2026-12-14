import Link from 'next/link';
import Picture from '@/components/ui/picture';
import { cn, localeHref } from '@/lib/utils';

type Props = {
  lng: string;
  className?: string;
  /** Logo height in px (width follows the 417×150 ratio). */
  height?: number;
  onClick?: () => void;
};

// Loaded eagerly but not preloaded: a preload would compete with the page's main image.
export default function Brand({ lng, className, height = 53, onClick }: Props) {
  const width = Math.round((height * 417) / 150);
  return (
    <Link
      href={localeHref(lng, '/')}
      onClick={onClick}
      aria-label="Sin Fronteras"
      className={cn(
        'inline-flex shrink-0 items-center rounded-md focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:outline-none',
        className
      )}
    >
      <Picture
        src="/images/logo/logo_sinfronteras-417x150.png"
        alt=""
        width={width}
        height={height}
        loading="eager"
        style={{ width, height }}
      />
    </Link>
  );
}
