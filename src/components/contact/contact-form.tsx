'use client';

import { useTransition, type FormEvent } from 'react';
import { Loader2Icon, MailIcon, SendIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from '@/app/i18n/client';
import { contact } from '@/actions/contact';
import Honeypot from '@/components/forms/honeypot';
import SocialLinks from '@/components/layout/social-links';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const EMAIL = 'travelblogsinfronteras@gmail.com';

export default function ContactForm({ lng }: { lng: string }) {
  const { t } = useTranslation(lng, 'contact');
  const [pending, startTransition] = useTransition();

  // onSubmit (not <form action>) so fields aren't auto-reset when the server returns an error.
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const result = await contact(formData);
      if (result.error) {
        toast.error(t(result.error));
        return;
      }
      form.reset();
      toast.success(t('success'));
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="flex flex-col gap-6">
          <h1 className="m-0 font-display text-5xl font-semibold tracking-wide uppercase sm:text-6xl">{t('title')}</h1>
          <p className="m-0 max-w-md text-lg leading-relaxed text-muted-foreground">{t('intro')}</p>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">{t('orEmail')}</span>
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex w-fit items-center gap-2 rounded-sm text-lg break-all underline-offset-4 transition-colors outline-none hover:text-brand hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/60"
            >
              <MailIcon className="size-4 shrink-0" aria-hidden />
              {EMAIL}
            </a>
          </div>
          <SocialLinks className="-ml-2.5" />
        </div>

        <form onSubmit={handleSubmit} className="relative flex flex-col gap-5 rounded-xl border bg-card p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">{t('name')}</Label>
              <Input id="name" name="name" type="text" required minLength={3} maxLength={100} autoComplete="name" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">{t('email')}</Label>
              <Input id="email" name="email" type="email" required autoComplete="email" maxLength={254} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="message">{t('message')}</Label>
            <Textarea id="message" name="message" required minLength={5} maxLength={5000} rows={6} className="min-h-36" />
          </div>
          <Honeypot />
          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={pending}>
              {pending ? <Loader2Icon className="animate-spin" /> : <SendIcon />}
              {pending ? t('submitting') : t('button')}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
