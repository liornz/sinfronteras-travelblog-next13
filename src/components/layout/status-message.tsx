import { cn } from '@/lib/utils';

type Props = {
  code?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
};

/** Centered full-page message for 404 / error / offline. */
export default function StatusMessage({ code, title, description, children, className }: Props) {
  return (
    <section
      className={cn(
        'mx-auto flex min-h-[60svh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center',
        className
      )}
    >
      {code && (
        <p aria-hidden className="m-0 font-display text-8xl leading-none font-semibold text-muted-foreground/70 sm:text-9xl">{code}</p>
      )}
      <h1 className="mt-4 mb-0 font-display text-4xl leading-tight font-medium uppercase tracking-wide text-balance">{title}</h1>
      {description && <p className="mt-3 mb-0 text-lg text-pretty text-muted-foreground">{description}</p>}
      {children && <div className="mt-8">{children}</div>}
    </section>
  );
}
