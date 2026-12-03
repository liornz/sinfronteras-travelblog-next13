'use client';

import { useEffect, useRef } from 'react';
import { HONEYPOT_FIELD, STARTED_AT_FIELD } from './honeypot-fields';

// Anti-spam traps: a hidden field form-filling bots fill (off-screen, not focusable, ignored by
// screen readers), and when the form appeared, so submissions faster than a human are dropped.
export default function Honeypot() {
  const startedAt = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (startedAt.current) startedAt.current.value = String(Date.now());
  }, []);

  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
      <label htmlFor={HONEYPOT_FIELD}>Website</label>
      <input type="text" id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
      <input ref={startedAt} type="hidden" name={STARTED_AT_FIELD} defaultValue="" />
    </div>
  );
}
