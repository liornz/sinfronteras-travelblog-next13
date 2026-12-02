import Image from 'next/image';
import Link from 'next/link';
import logo from '../../../public/images/logo/logo_sinfronteras-417x150.png';
import { cn, localeHref } from '@/lib/utils';

type Props = {
  lng: string;
  className?: string;
  /** Logo height in px (width follows the 417×150 ratio). */
  height?: number;
  onClick?: () => void;
};

export default function Brand({ lng, className, height = 53, onClick }: Props) {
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
      <Image
        src={logo}
        alt=""
        height={height}
        style={{ width: 'auto', height }}
        sizes={`${Math.round((height * 417) / 150)}px`}
        preload
      />
    </Link>
  );
}
