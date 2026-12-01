'use client';

import React, { useTransition } from 'react';
import styles from './new-comment.module.scss';
import { useTranslation } from '../../app/i18n/client';
import { addComment } from '@/actions/comments';
import Button from './button';
import { toast } from 'react-toastify';
import Honeypot from '@/components/forms/honeypot';

interface Props {
  lng: string;
  destinationSlug: string;
  countrySlug: string;
}

const NewComment: React.FC<Props> = (props) => {
  const { lng, countrySlug, destinationSlug } = props;
  const { t } = useTranslation(lng, 'comments');
  const [pending, startTransition] = useTransition();

  // onSubmit, not a form action: React resets action forms even on error, losing the visitor's text.
  const submitHandler = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const result = await addComment(formData, countrySlug, destinationSlug, lng);
      if (result.error) {
        toast(t(result.error));
        return;
      }
      form.reset();
      toast(t('success'));
    });
  };

  return (
    <form className={styles.form} onSubmit={submitHandler}>
      <div className={styles.row}>
        <div className={styles.control}>
          <label htmlFor="email">{t('email')}</label>
          <input type="email" id="email" name="email" required maxLength={254} />
        </div>
        <div className={styles.control}>
          <label htmlFor="name">{t('name')}</label>
          <input type="text" id="name" name="name" required minLength={2} maxLength={100} />
        </div>
      </div>
      <div className={styles.control}>
        <label htmlFor="comment">{t('comment')}</label>
        <textarea name="comment" id="comment" rows={5} required minLength={2} maxLength={2000}></textarea>
      </div>
      <Honeypot />
      <Button lng={lng} pending={pending} />
    </form>
  );
};

export default NewComment;
