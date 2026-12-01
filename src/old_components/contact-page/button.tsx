import styles from './contact.module.scss';
import { useTranslation } from '../../app/i18n/client';

type Props = {
  lng: string;
  pending: boolean;
};

export default function Button({ lng, pending }: Props) {
  const { t } = useTranslation(lng, 'contact');
  return <button className={styles.button} disabled={pending}>{pending ? t('submitting') : t('button')}</button>;
}
