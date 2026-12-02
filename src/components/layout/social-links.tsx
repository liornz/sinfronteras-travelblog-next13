import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa';
import { cn } from '@/lib/utils';

export const socialLinks = [
  { name: 'YouTube', href: 'https://www.youtube.com/channel/UCWeBug5IyKmZq81ulHUKwkg', Icon: FaYoutube },
  { name: 'Instagram', href: 'https://www.instagram.com/alalufvictor.sinfronteras/', Icon: FaInstagram },
  { name: 'Facebook', href: 'https://www.facebook.com/victor.alaluf', Icon: FaFacebookF },
];

export default function SocialLinks({ className, itemClassName }: { className?: string; itemClassName?: string }) {
  return (
    <ul className={cn('m-0 flex list-none items-center gap-1 p-0', className)}>
      {socialLinks.map(({ name, href, Icon }) => (
        <li key={name}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={name}
            className={cn(
              'inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:outline-none',
              itemClassName
            )}
          >
            <Icon className="size-4" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
