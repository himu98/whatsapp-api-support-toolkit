# WhatsApp API Support Toolkit

A small Node.js toolkit (no dependencies) for the questions that fill a WhatsApp Business API support queue:

- "My message shows as failed. Why?"
- "Why didn't my customer get the message?"
- "Is my request wrong, or is it the template?"
- "Why isn't my webhook receiving anything?"

Give it a webhook payload or a send-message request, and it tells you what happened, the likely cause, what to do, and whether retrying will help. The [runbook](docs/RUNBOOK.md) covers the cases that need a person.

```
$ node bin/diagnose.mjs samples/status-failed-131047.json
STATUS   2026-12-05T12:00:00.000Z  message wamid.HBgL... to 4915112345678: FAILED
         Error 131047: Re-engagement message  [Customer service window]
         Details: Message failed to send because more than 24 hours have passed since the customer last replied to this number.
         Likely cause: More than 24 hours since the user last messaged, so the customer service window is closed.
         What to do:   Send an approved template message instead of free text.
         Retry?        No, it will fail the same way

$ node bin/diagnose.mjs samples/request-template-bad.json --placeholders 2
Problems found:
  - "to" should be the full international number, digits only (got "+49 151 1234 5678").
  - Template body has 2 placeholder(s) but 1 parameter(s) were sent; this returns error 132000.
```

## What's inside

| Path | What it does |
|---|---|
| `lib/webhook.js` | Flattens Cloud API webhooks (`entry[].changes[].value`) into inbound messages, statuses (sent/delivered/read/failed) and errors |
| `lib/errors.js` | 34 common error codes, each with its area, likely cause, fix, and whether to retry |
| `lib/window.js` | Checks whether the 24-hour customer service window is open for this user, and whether to send free text or a template |
| `lib/request.js` | Checks a `POST /messages` body before sending: number format, type/object match, text length, template name/language, parameter count |
| `lib/report.js` | Plain-text output you can paste into a ticket |
| `bin/diagnose.mjs` | Command-line tool for all of the above |
| `scripts/webhook-receiver.mjs` | Test receiver that answers `200` first and diagnoses afterwards |
| `samples/` | Realistic sample payloads: inbound text, delivered/read, failed 131047 / 131026 / 132000 / 131049, rate limit, good and bad template requests |
| `docs/RUNBOOK.md` | Support playbooks: undelivered messages, silent webhooks, template problems, rate limits, account and billing |
| `docs/whatsapp-app-vs-business-app-vs-api.md` | Plain-language comparison for customers |
| `docs/support-replies.md` | Reply drafts for the most common tickets |

## Use it

```bash
node bin/diagnose.mjs <webhook-or-request.json> [--placeholders N]
node bin/diagnose.mjs --code 131026                     # explain one error code
node bin/diagnose.mjs --window 2026-12-04T10:00:00Z     # is the 24h window still open?
PORT=3000 node scripts/webhook-receiver.mjs             # watch live webhooks (expose with a tunnel)
npm test                                                # 14 tests
```

With 360dialog:
- **Set the webhook URL for a number:** `POST https://waba-v2.360dialog.io/v1/configs/webhook` with the `D360-API-KEY` header.
- **Send messages:** `POST https://waba-v2.360dialog.io/messages`.

See the runbook for the checks.

## Why I built it

I built it to learn the WhatsApp Business Platform the way a support engineer uses it: starting from the error the customer sees and working back to the cause. Error meanings come from Meta's error code reference. Webhook and sending details come from Meta's and 360dialog's documentation, checked in December 2026.

Built by Shakib Hasan Himu · github.com/himu98
