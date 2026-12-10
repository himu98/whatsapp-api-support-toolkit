// Flattens a WhatsApp Cloud API webhook (object -> entry[] -> changes[] -> value)
// into a simple list of events a support engineer can read.
import { explainError } from './errors.js';

const tsToIso = (ts) => (ts ? new Date(Number(ts) * 1000).toISOString() : null);

export function parseWebhook(body) {
  if (!body || body.object !== 'whatsapp_business_account' || !Array.isArray(body.entry)) {
    return { ok: false, reason: 'Not a WhatsApp Cloud API webhook (expected object "whatsapp_business_account" with entry[]).', events: [] };
  }
  const events = [];
  for (const entry of body.entry) {
    for (const change of entry.changes || []) {
      const v = change.value || {};
      const base = { wabaId: entry.id, field: change.field, phoneNumberId: v.metadata?.phone_number_id, businessNumber: v.metadata?.display_phone_number };
      const names = Object.fromEntries((v.contacts || []).map((c) => [c.wa_id, c.profile?.name]));

      for (const m of v.messages || []) {
        events.push({
          ...base, kind: 'inbound_message', messageId: m.id, from: m.from, name: names[m.from] || null,
          type: m.type, text: m.text?.body ?? null, at: tsToIso(m.timestamp),
          errors: (m.errors || []).map((e) => ({ ...explainError(e.code), details: e.error_data?.details || e.message })),
        });
      }
      for (const s of v.statuses || []) {
        events.push({
          ...base, kind: 'status', messageId: s.id, status: s.status, recipient: s.recipient_id, at: tsToIso(s.timestamp),
          pricingCategory: s.pricing?.category ?? null, billable: s.pricing?.billable ?? null,
          errors: (s.errors || []).map((e) => ({ ...explainError(e.code), details: e.error_data?.details || e.message })),
        });
      }
      for (const e of v.errors || []) {
        events.push({ ...base, kind: 'error', errors: [{ ...explainError(e.code), details: e.error_data?.details || e.message }] });
      }
    }
  }
  return { ok: true, events };
}
