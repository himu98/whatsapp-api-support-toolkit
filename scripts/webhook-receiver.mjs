// Minimal webhook receiver for testing. Answers 200 immediately (WhatsApp retries
// non-200 responses, and 360dialog asks for very fast responses), then prints a diagnosis.
// Run: node scripts/webhook-receiver.mjs   (PORT=3000 by default; expose with a tunnel such as ngrok)
import http from 'node:http';
import { parseWebhook } from '../lib/webhook.js';
import { formatEvents } from '../lib/report.js';

export function createReceiver(log = console.log) {
  return http.createServer((req, res) => {
    if (req.method !== 'POST') { res.writeHead(200).end('ok'); return; }
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', () => {
      res.writeHead(200).end();               // acknowledge first
      setImmediate(() => {                    // then do the work
        try { log(`\n--- ${new Date().toISOString()} ---\n${formatEvents(parseWebhook(JSON.parse(raw)).events)}`); }
        catch (e) { log(`Could not parse webhook body: ${e.message}`); }
      });
    });
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 3000);
  createReceiver().listen(port, () => console.log(`Listening on http://localhost:${port} ...`));
}
