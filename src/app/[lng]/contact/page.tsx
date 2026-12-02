import type { Metadata } from 'next';
import ContactForm from '@/components/contact/contact-form';

type Props = {
  params: Promise<{ lng: string }>;
};

export const metadata: Metadata = {
  title: 'Sin Fronteras - Contact',
  description: 'Get in touch with Sin Fronteras – questions, collaborations or travel tips.',
};

export default async function ContactPage({ params }: Props) {
  const { lng } = await params;
  return <ContactForm lng={lng} />;
}
