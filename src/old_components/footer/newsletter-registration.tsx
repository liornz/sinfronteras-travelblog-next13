'use client';

import React, { useTransition } from 'react';
import styles from './newsletter-registration.module.scss';
import { useTranslation } from '../../app/i18n/client';
import { register } from '@/actions/newsletter-registration';
import Honeypot from '@/components/forms/honeypot';
import { toast } from 'react-toastify';

type NewsletterProps = {
  lng: string;
};

const Newsletter: React.FC<NewsletterProps> = ({ lng }) => {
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
        toast(t(result.error));
        return;
      }
      form.reset();
      toast(t('success'));
    });
  };

  return (
    <div className={styles.container}>
      <p>
        <strong>{t('newsletter-main')}</strong>
      </p>
      <p>{t('newsletter-sub')}</p>
      <form onSubmit={submitHandler}>
        <Honeypot />
        <input type="email" name="email" id="user-email" required maxLength={254} placeholder={t('placeholder') as string} />
        <button disabled={pending}>{t('button')}</button>
      </form>
    </div>
  );
};

export default Newsletter;
