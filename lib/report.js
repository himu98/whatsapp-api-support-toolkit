// Turns parsed events into a plain-text report a support engineer can paste into a ticket.
const RETRY = { no: 'No, it will fail the same way', later: 'Yes, but wait first', yes: 'Yes', unknown: 'Unknown' };

export function formatEvents(events) {
  if (!events.length) return 'No messages, statuses or errors in this payload.';
  const out = [];
  for (const e of events) {
    if (e.kind === 'inbound_message') {
      out.push(`INBOUND  ${e.at}  from ${e.from}${e.name ? ` (${e.name})` : ''}  type=${e.type}${e.text ? `  "${e.text}"` : ''}`);
      out.push('         -> The customer service window is now open for 24 hours for this user.');
    } else if (e.kind === 'status') {
      out.push(`STATUS   ${e.at}  message ${e.messageId} to ${e.recipient}: ${e.status.toUpperCase()}${e.pricingCategory ? `  [${e.pricingCategory}]` : ''}`);
    } else {
      out.push(`ERROR    (not tied to a single message)`);
    }
    for (const err of e.errors || []) {
      out.push(`         Error ${err.code}: ${err.title}  [${err.areaLabel || err.area}]`);
      if (err.details) out.push(`         Details: ${err.details}`);
      out.push(`         Likely cause: ${err.cause}`);
      out.push(`         What to do:   ${err.fix}`);
      out.push(`         Retry?        ${RETRY[err.retry] || err.retry}`);
    }
  }
  return out.join('\n');
}
