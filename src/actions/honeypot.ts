import { HONEYPOT_FIELD, STARTED_AT_FIELD } from '@/components/forms/honeypot-fields';

// Humans take longer than this from the form appearing to submitting it.
const MIN_FILL_MS = 3000;

// True for a bot: the hidden trap field was filled, or the form was submitted too fast (or
// without the timestamp the page sets). Callers return success without saving, so the bot gets
// no signal to adapt.
export const isBot = (formData: FormData) => {
  const v = formData.get(HONEYPOT_FIELD);
  if (typeof v === 'string' && v.trim() !== '') return true;
  const startedAt = Number(formData.get(STARTED_AT_FIELD));
  return !startedAt || Date.now() - startedAt < MIN_FILL_MS;
};
