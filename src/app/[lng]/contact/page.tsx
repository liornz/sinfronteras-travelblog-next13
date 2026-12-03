import type { Metadata } from 'next';
import { useTranslation } from '@/app/i18n';
import { getMessages } from '@/app/i18n/messages';
import ContactForm from '@/components/contact/contact-form';
import { pageAlternates } from '@/lib/utils';

type Props = {
  params: Promise<{ lng: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lng } = await params;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'contact');
  return { title: `Sin Fronteras - ${t('title')}`, description: t('intro'), alternates: pageAlternates(lng, '/contact') };
}

export default async function ContactPage({ params }: Props) {
  const { lng } = await params;
  return <ContactForm messages={await getMessages(lng, 'contact')} />;
}
