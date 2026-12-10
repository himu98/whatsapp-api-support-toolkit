import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parseWebhook } from '../lib/webhook.js';
import { explainError, ERRORS } from '../lib/errors.js';
import { serviceWindow } from '../lib/window.js';
import { checkSendRequest } from '../lib/request.js';
import { formatEvents } from '../lib/report.js';
import { createReceiver } from '../scripts/webhook-receiver.mjs';

const load = (n) => JSON.parse(readFileSync(new URL(`../samples/${n}`, import.meta.url)));

test('every catalogued error has cause, fix and a retry decision', () => {
  for (const [code, e] of Object.entries(ERRORS)) {
    assert.ok(e.title && e.cause && e.fix, `code ${code} incomplete`);
    assert.ok(['no', 'later', 'yes'].includes(e.retry), `code ${code} retry`);
  }
});

test('unknown codes are reported as unknown, not guessed', () => {
  assert.equal(explainError(999999).known, false);
});

test('parses an inbound message with the contact name', () => {
  const { events } = parseWebhook(load('inbound-text.json'));
  assert.equal(events.length, 1);
  assert.equal(events[0].kind, 'inbound_message');
  assert.equal(events[0].name, 'Maria Lopez');
  assert.equal(events[0].text, 'Hi, where is my order #4821?');
  assert.equal(events[0].at, '2026-12-05T11:00:00.000Z');
});

test('parses delivered and read statuses with pricing category', () => {
  const { events } = parseWebhook(load('status-delivered-read.json'));
  assert.deepEqual(events.map((e) => e.status), ['delivered', 'read']);
  assert.equal(events[0].pricingCategory, 'utility');
});

test('failed 131047 is explained as a closed customer service window', () => {
  const { events } = parseWebhook(load('status-failed-131047.json'));
  const err = events[0].errors[0];
  assert.equal(events[0].status, 'failed');
  assert.equal(err.code, 131047);
  assert.equal(err.area, 'window');
  assert.match(err.fix, /template/);
  assert.equal(err.retry, 'no');
});

test('value-level errors (rate limit) are picked up', () => {
  const { events } = parseWebhook(load('value-error-130429.json'));
  assert.equal(events[0].kind, 'error');
  assert.equal(events[0].errors[0].retry, 'later');
});

test('non-WhatsApp payloads are rejected clearly', () => {
  assert.equal(parseWebhook({ hello: 'world' }).ok, false);
});

test('report is readable and includes the fix', () => {
  const text = formatEvents(parseWebhook(load('status-failed-132000.json')).events);
  assert.match(text, /FAILED/);
  assert.match(text, /Error 132000/);
  assert.match(text, /one value per/);
});

test('customer service window: open, closed, never', () => {
  const now = new Date('2026-12-05T12:00:00Z');
  const open = serviceWindow('2026-12-05T02:00:00Z', now);
  assert.equal(open.open, true);
  assert.equal(open.timeLeft, '14h 0m');
  const closed = serviceWindow('2026-12-04T11:59:00Z', now);
  assert.equal(closed.open, false);
  assert.equal(closed.send, 'template');
  assert.equal(serviceWindow(null, now).open, false);
});

test('request check: catches formatted number and parameter mismatch', () => {
  const r = checkSendRequest(load('request-template-bad.json'), { templatePlaceholders: 2 });
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.includes('digits only')));
  assert.ok(r.problems.some((p) => p.includes('132000')));
});

test('request check: accepts a correct template request', () => {
  assert.equal(checkSendRequest(load('request-template-good.json'), { templatePlaceholders: 2 }).ok, true);
});

test('request check: text message rules', () => {
  const r = checkSendRequest({ messaging_product: 'whatsapp', to: '4915112345678', type: 'text', text: { body: 'x'.repeat(5000) } });
  assert.ok(r.problems.some((p) => p.includes('4096')));
  assert.ok(r.warnings.some((w) => w.includes('24-hour')));
  assert.ok(!checkSendRequest({ to: '491511', type: 'text', text: { body: 'hi' } }).ok);
});

test('CLI: diagnoses a webhook file and looks up a code', () => {
  const out = execFileSync('node', ['bin/diagnose.mjs', 'samples/status-failed-131026.json']).toString();
  assert.match(out, /Message undeliverable/);
  const code = execFileSync('node', ['bin/diagnose.mjs', '--code', '131056']).toString();
  assert.match(code, /Pair rate limit/);
});

test('receiver answers 200 before processing', async () => {
  const logs = [];
  const server = createReceiver((l) => logs.push(l)).listen(0);
  const { port } = server.address();
  const res = await fetch(`http://localhost:${port}/`, { method: 'POST', body: JSON.stringify(load('status-failed-131047.json')) });
  assert.equal(res.status, 200);
  await new Promise((r) => setTimeout(r, 50));
  server.close();
  assert.match(logs.join('\n'), /131047/);
});
