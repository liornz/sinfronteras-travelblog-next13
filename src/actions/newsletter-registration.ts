'use server';

import { connectDatabase } from '@/utils/mongodb-utils';
import { z } from 'zod';
import { isBot } from './honeypot';
import type { ActionResult } from './types';

const schema = z.email().max(254);

export const register = async (formData: FormData): Promise<ActionResult> => {
  if (isBot(formData)) return {};
  const email = formData.get('email');
  const parsed = schema.safeParse(typeof email === 'string' ? email.trim().toLowerCase() : email);
  if (!parsed.success) return { error: 'invalid' };

  let client;
  try {
    client = await connectDatabase();
    // Upsert so subscribing twice doesn't create duplicates.
    await client
      .db()
      .collection('newsletter')
      .updateOne({ email: parsed.data }, { $setOnInsert: { email: parsed.data, date: new Date() } }, { upsert: true });
  } catch (error) {
    console.error('Failed to register newsletter email:', error);
    return { error: 'failed' };
  } finally {
    await client?.close();
  }
  return {};
};
