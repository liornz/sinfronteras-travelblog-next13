// Anti-spam trap: hidden from people (off-screen, not focusable, ignored by screen readers),
// but form-filling bots fill it. Actions drop submissions where it has a value.
export const HONEYPOT_FIELD = 'website';

export default function Honeypot() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
      <label htmlFor={HONEYPOT_FIELD}>Website</label>
      <input type="text" id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
    </div>
  );
}
