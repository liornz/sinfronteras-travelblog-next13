'use server';

import { connectDatabase, insertDucument } from '@/utils/mongodb-utils';
import { Resend } from 'resend';
import { z } from 'zod';
import { isBot } from './honeypot';
import type { ActionResult } from './types';

const TO = 'travelblogsinfronteras@gmail.com';
// sinfronteras-travelblog.com must be a verified domain in Resend (DNS records in Vercel).
// No mailbox behind it: replies go to replyTo (the visitor).
const FROM = 'Sin Fronteras website <noreply@sinfronteras-travelblog.com>';

const schema = z.object({
  email: z.email().max(254),
  name: z.string().trim().min(3).max(100),
  message: z.string().trim().min(5).max(5000),
});

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const contact = async (formData: FormData): Promise<ActionResult> => {
  if (isBot(formData)) return {};
  const parsed = schema.safeParse({
    email: formData.get('email'),
    name: formData.get('name'),
    message: formData.get('message'),
  });
  if (!parsed.success) return { error: 'invalid' };
  const { email, name, message } = parsed.data;

  // Email first: it is what the visitor is waiting on. The DB copy is a record and
  // must not block or fail the send.
  try {
    // Created per call: the constructor throws when RESEND_API_KEY is unset (e.g. local builds).
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      to: TO,
      from: FROM,
      replyTo: email,
      subject: `Sin Fronteras - Contact Form - ${name.replace(/\s+/g, ' ')}`,
      text: `New message from ${name} - ${email}\n\n${message}`,
      html: `<h2>New message from ${escapeHtml(name)} - ${escapeHtml(email)}</h2><hr><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    });
    if (error) throw error;
  } catch (error) {
    console.error('contact form: Resend send failed', error);
    return { error: 'failed' };
  }

  let client;
  try {
    client = await connectDatabase();
    await insertDucument(client, 'messages', { email, name, message, date: new Date() });
  } catch (error) {
    console.error('contact form: saving message to MongoDB failed', error);
  } finally {
    await client?.close();
  }
  return {};
};
