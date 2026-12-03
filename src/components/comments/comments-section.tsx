import { MessageCircleIcon } from 'lucide-react';
import { useTranslation } from '@/app/i18n';
import { connectDatabase, getAllDocuments } from '@/utils/mongodb-utils';
import { getMessages } from '@/app/i18n/messages';
import CommentForm from './comment-form';

type Props = { lng: string; countrySlug: string; destinationSlug: string };

const getComments = async (countrySlug: string, destinationSlug: string) => {
  let client;
  try {
    client = await connectDatabase();
    return await getAllDocuments(client, 'comments', { countrySlug, destinationSlug }, { _id: -1 });
  } catch (error) {
    // At build time, don't fail the deploy: render without comments; ISR fills them in later.
    // At runtime (ISR), rethrow so Next keeps serving the last good page instead of an empty list.
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw error;
    console.error('Failed to fetch comments from MongoDB:', error);
    return [];
  } finally {
    // Also on failure: a leaked client holds an Atlas connection.
    await client?.close();
  }
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');

export default async function CommentsSection({ lng, countrySlug, destinationSlug }: Props) {
  // Server-side i18n helper (async function), not a React hook despite its name.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'comments');
  const comments = await getComments(countrySlug, destinationSlug);
  // UTC so the build/ISR server and any timezone render the same date.
  const fmt = new Intl.DateTimeFormat(lng, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  return (
    <section aria-labelledby="comments-title" className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h2 id="comments-title" className="m-0 flex items-center gap-3 font-display text-3xl tracking-wide uppercase">
        <MessageCircleIcon className="size-6 text-brand" aria-hidden />
        {t('list-title')}
        {comments.length > 0 && <span className="text-lg text-muted-foreground">({comments.length})</span>}
      </h2>
      <p className="mt-2 mb-6 text-muted-foreground">{t('title')}</p>

      <CommentForm lng={lng} countrySlug={countrySlug} destinationSlug={destinationSlug} messages={await getMessages(lng, 'comments')} />

      {comments.length === 0 ? (
        <p className="mt-8 mb-0 text-center text-sm text-muted-foreground">{t('empty')}</p>
      ) : (
        <ul className="m-0 mt-8 grid list-none gap-6 p-0">
          {comments.map((c) => (
            <li key={c._id} className="flex gap-4">
              <span
                aria-hidden
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/15 text-sm font-semibold text-brand"
              >
                {initials(c.name) || '?'}
              </span>
              <div className="min-w-0 flex-1 border-b pb-6">
                <p className="m-0 flex flex-wrap items-baseline gap-x-3">
                  <span className="font-semibold">{c.name}</span>
                  <time dateTime={c.date} className="text-xs text-muted-foreground">
                    {fmt.format(new Date(c.date))}
                  </time>
                </p>
                <p className="mt-1.5 mb-0 whitespace-pre-line text-foreground/85">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
