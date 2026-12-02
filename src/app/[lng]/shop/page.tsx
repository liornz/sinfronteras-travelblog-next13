import type { Metadata } from 'next';
import Link from 'next/link';
import { ShoppingBagIcon } from 'lucide-react';
import { useTranslation } from '@/app/i18n';
import StatusMessage from '@/components/layout/status-message';
import { Button } from '@/components/ui/button';
import { localeHref } from '@/lib/utils';

type Props = {
  params: Promise<{ lng: string }>;
};

// Not linked from the nav until the shop exists; kept for old links.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lng } = await params;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'shop');
  return { title: `Sin Fronteras - ${t('title')}`, robots: { index: false } };
}

export default async function ShopPage({ params }: Props) {
  const { lng } = await params;
  // Server-side i18n helper (async function), not a React hook despite its name.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'shop');
  return (
    <StatusMessage title={t('title')} description={t('sub')}>
      <div className="flex flex-col items-center gap-8">
        <ShoppingBagIcon aria-hidden className="size-10 text-brand" />
        <Button asChild size="lg">
          <Link href={localeHref(lng, '/destinations')}>{t('cta')}</Link>
        </Button>
      </div>
    </StatusMessage>
  );
}
