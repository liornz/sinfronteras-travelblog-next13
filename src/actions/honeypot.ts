import { HONEYPOT_FIELD } from '@/components/forms/honeypot';

// True when the hidden trap field was filled: a bot. Callers return success without saving,
// so the bot gets no signal to adapt.
export const isBot = (formData: FormData) => {
  const v = formData.get(HONEYPOT_FIELD);
  return typeof v === 'string' && v.trim() !== '';
};
