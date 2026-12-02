'use client';

import { useTransition } from 'react';
import { ArrowRightIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from '@/app/i18n/client';
import { register } from '@/actions/newsletter-registration';
import Honeypot from '@/components/forms/honeypot';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function NewsletterForm({ lng }: { lng: string }) {
  const { t } = useTranslation(lng, 'footer');
  const [pending, startTransition] = useTransition();

  // onSubmit, not a form action: React resets action forms even on error.
  const submitHandler = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const result = await register(formData);
      if (result.error) {
        toast.error(t(result.error));
        return;
      }
      form.reset();
      toast.success(t('success'));
    });
  };

  return (
    <form onSubmit={submitHandler} className="relative mt-4 flex gap-2">
      <Honeypot />
      <label htmlFor="newsletter-email" className="sr-only">
        {t('placeholder')}
      </label>
      <Input
        id="newsletter-email"
        type="email"
        name="email"
        required
        maxLength={254}
        autoComplete="email"
        placeholder={t('placeholder')}
        className="h-10 bg-white/5"
      />
      <Button type="submit" disabled={pending} className="h-10 shrink-0 px-4">
        {t('button')}
        <ArrowRightIcon />
      </Button>
    </form>
  );
}
