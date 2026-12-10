// The customer service window: 24 hours from the user's last message (or call).
// Free-form (non-template) messages can only be sent while it is open.
export const WINDOW_HOURS = 24;

export function serviceWindow(lastUserMessageAt, now = new Date()) {
  if (!lastUserMessageAt) {
    return { open: false, reason: 'The user has never messaged this number.', send: 'template' };
  }
  const last = new Date(lastUserMessageAt);
  const closesAt = new Date(last.getTime() + WINDOW_HOURS * 3600 * 1000);
  const msLeft = closesAt - now;
  if (msLeft > 0) {
    const h = Math.floor(msLeft / 3600000);
    const m = Math.floor((msLeft % 3600000) / 60000);
    return { open: true, closesAt: closesAt.toISOString(), timeLeft: `${h}h ${m}m`, send: 'free-form or template' };
  }
  return { open: false, closedAt: closesAt.toISOString(), reason: 'More than 24 hours since the user last messaged (expect error 131047 for free text).', send: 'template' };
}
