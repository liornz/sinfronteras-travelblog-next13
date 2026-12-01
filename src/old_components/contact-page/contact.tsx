'use client';
import React, { useTransition } from 'react';
import styles from './contact.module.scss';
import { useTranslation } from '../../app/i18n/client';
import Button from './button';
import { contact } from '@/actions/contact';
import { toast } from 'react-toastify';
import Honeypot from '@/components/forms/honeypot';

type Props = {
  lng: string;
};

const Contact: React.FC<Props> = ({ lng }) => {
  const { t } = useTranslation(lng, 'contact');
  const [pending, startTransition] = useTransition();

  // onSubmit, not a form action: React resets action forms even on error, losing the visitor's message.
  const submitHandler = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const result = await contact(formData);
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
      <h1>{t('title')}</h1>
      <form className={styles.form} onSubmit={submitHandler}>
        <div className={styles.row}>
          <div className={styles.control}>
            <label htmlFor="email">{t('email')}</label>
            <input type="email" id="email" name="email" required maxLength={254} />
          </div>
          <div className={styles.control}>
            <label htmlFor="name">{t('name')}</label>
            <input type="text" id="name" name="name" required minLength={3} maxLength={100} />
          </div>
        </div>
        <div className={styles.control}>
          <label htmlFor="message">{t('message')}</label>
          <textarea name="message" id="message" rows={5} required minLength={5} maxLength={5000}></textarea>
        </div>
        <Honeypot />
        <Button lng={lng} pending={pending} />
      </form>
    </div>
  );
};

export default Contact;
