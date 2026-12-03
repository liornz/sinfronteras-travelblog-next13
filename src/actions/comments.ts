'use server';

import { languages } from '@/app/i18n/settings';
import { siteExists } from '@/utils/data-utils';
import { connectDatabase, insertDucument } from '@/utils/mongodb-utils';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { isBot } from './honeypot';
import type { ActionResult } from './types';

const slug = z.string().regex(/^[a-z0-9-]{1,100}$/);

const schema = z.object({
  countrySlug: slug,
  destinationSlug: slug,
  email: z.email().max(254),
  name: z.string().trim().min(2).max(100),
  text: z.string().trim().min(2).max(2000),
});

export const addComment = async (
  formData: FormData,
  countrySlug: string,
  destinationSlug: string,
  lng: string
): Promise<ActionResult> => {
  if (isBot(formData)) return {};
  const parsed = schema.safeParse({
    countrySlug,
    destinationSlug,
    email: formData.get('email'),
    name: formData.get('name'),
    text: formData.get('comment'),
  });
  if (!parsed.success || !languages.includes(lng)) return { error: 'invalid' };
  // Slugs come from the client: only accept episodes that exist.
  if (!siteExists(parsed.data.countrySlug, lng, parsed.data.destinationSlug)) return { error: 'invalid' };

  let client;
  try {
    client = await connectDatabase();
    await insertDucument(client, 'comments', { ...parsed.data, date: new Date() });
  } catch (error) {
    console.error('Failed to save comment:', error);
    return { error: 'failed' };
  } finally {
    await client?.close();
  }

  // Comments are shared across languages, so refresh every language version of the page.
  for (const l of languages) revalidatePath(`/${l}/destinations/${parsed.data.countrySlug}/${parsed.data.destinationSlug}`);
  return {};
};
