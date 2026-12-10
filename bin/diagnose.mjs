#!/usr/bin/env node
// Usage:
//   node bin/diagnose.mjs samples/status-failed-131047.json        (webhook payload)
//   node bin/diagnose.mjs request.json --placeholders 2           (send request body)
//   node bin/diagnose.mjs --code 131026                           (look up one error)
//   node bin/diagnose.mjs --window 2026-12-04T10:00:00Z           (is the 24h window open?)
import { readFileSync } from 'node:fs';
import { parseWebhook } from '../lib/webhook.js';
import { checkSendRequest } from '../lib/request.js';
import { explainError } from '../lib/errors.js';
import { serviceWindow } from '../lib/window.js';
import { formatEvents } from '../lib/report.js';

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };

if (flag('--code')) {
  const e = explainError(flag('--code'));
  console.log(`Error ${e.code}: ${e.title}\nArea: ${e.areaLabel || e.area}\nCause: ${e.cause}\nFix: ${e.fix}\nRetry: ${e.retry}`);
  process.exit(0);
}
if (args.includes('--window')) {
  console.log(JSON.stringify(serviceWindow(flag('--window')), null, 2));
  process.exit(0);
}
const file = args.find((a) => !a.startsWith('--') && a !== flag('--placeholders'));
if (!file) { console.error('Usage: node bin/diagnose.mjs <payload.json> [--placeholders N] | --code N | --window ISO_TIME'); process.exit(1); }

let body;
try { body = JSON.parse(readFileSync(file, 'utf8')); }
catch (e) { console.error(`Could not read JSON from ${file}: ${e.message}`); process.exit(1); }

if (body.object === 'whatsapp_business_account') {
  console.log(formatEvents(parseWebhook(body).events));
} else {
  const ph = flag('--placeholders');
  const r = checkSendRequest(body, { templatePlaceholders: ph === undefined ? undefined : Number(ph) });
  console.log(r.ok ? 'Request looks valid.' : 'Problems found:');
  r.problems.forEach((p) => console.log(`  - ${p}`));
  r.warnings.forEach((w) => console.log(`  note: ${w}`));
  process.exit(r.ok ? 0 : 2);
}
