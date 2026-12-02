'use client';

import { useTransition } from 'react';
import { Loader2Icon, SendIcon } from 'lucide-react';
import { toast } from 'sonner';
import { createT, type Messages } from '@/app/i18n/t';
import { addComment } from '@/actions/comments';
import Honeypot from '@/components/forms/honeypot';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type Props = { lng: string; countrySlug: string; destinationSlug: string; messages: Messages };

export default function CommentForm({ lng, countrySlug, destinationSlug, messages }: Props) {
  const t = createT(messages);
  const [pending, startTransition] = useTransition();

  // onSubmit, not a form action: React resets action forms even on error, losing the visitor's text.
  const submitHandler = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const result = await addComment(formData, countrySlug, destinationSlug, lng);
      if (result.error) {
        toast.error(t(result.error));
        return;
      }
      form.reset();
      toast.success(t('success'));
    });
  };

  return (
    <form onSubmit={submitHandler} className="relative grid gap-4 rounded-xl border bg-card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="comment-name">{t('name')}</Label>
          <Input id="comment-name" name="name" required minLength={2} maxLength={100} autoComplete="name" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="comment-email">{t('email')}</Label>
          <Input id="comment-email" type="email" name="email" required maxLength={254} autoComplete="email" />
          <p className="m-0 text-xs text-muted-foreground">{t('emailNote')}</p>
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="comment-text">{t('comment')}</Label>
        <Textarea id="comment-text" name="comment" rows={4} required minLength={2} maxLength={2000} />
      </div>
      <Honeypot />
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2Icon className="animate-spin" /> : <SendIcon />}
          {pending ? t('submitting') : t('button')}
        </Button>
      </div>
    </form>
  );
}
