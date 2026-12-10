# Support runbook: WhatsApp Business API

**First question on every ticket:** do we have a message ID (`wamid...`), the recipient number and a time with time zone? If not, ask for them first. Then run the payload through `bin/diagnose.mjs`.

## 1. "My message was not delivered"

1. **Find the status webhooks for that `wamid`.** The usual order is `sent`, then `delivered`, then `read`. A failure shows as `failed` with an `errors[]` array.
2. **`failed` with a code:** run `node bin/diagnose.mjs --code <code>`. The most common ones:
   - **131047 (window closed):** free text was sent more than 24 hours after the user's last message. Use a template.
   - **131026 (undeliverable):** the user isn't on WhatsApp with that number, hasn't accepted the latest terms, or has an old app. We can't fix this from our side, so the business needs to reach the user another way.
   - **131049 (healthy ecosystem):** Meta limited marketing messages to this user. Don't resend right away; wait at least 24 hours and review how often they send marketing.
   - **131050:** the user opted out of marketing from this business. Never retry.
   - **132000 / 132001 / 132012:** a template problem. See section 3.
3. **`sent` but never `delivered`:** the user's phone may be off or offline, so delivery can come later. Check the number is right (country code, no leading 0 after the country code).
4. **No status webhooks at all:** see section 2. The message may have been accepted while the webhook isn't reaching the customer.

## 2. "Our webhook isn't receiving anything"

1. **Check the configured URL:** `GET https://waba-v2.360dialog.io/v1/configs/webhook` with the customer's `D360-API-KEY`. Make sure it's the URL they expect, with no typo, using `https` and the right path.
2. **Check the endpoint meets the rules:**
   - HTTPS with a valid certificate
   - returns `200 OK` to every request
   - answers fast (360dialog's docs ask for very low latency)

   Anything else counts as a failure, and WhatsApp retries with backoff for up to 7 days.
3. **Test it from outside:** `curl -X POST <url> -H "Content-Type: application/json" -d @samples/inbound-text.json -i`. Look for a 200, the response time, and any redirect. Redirects and 401s from auth middleware are common causes.
4. **Ask what changed:** was the URL changed recently? Is there a WABA-level webhook (`/waba_webhook`) or a phone-number-level one that overrides what they think is set?
5. **Ask them to log the raw body before parsing.** "Receiving nothing" is often "receiving it, but the parser throws". For example, the code expects `messages[]` when the payload only has `statuses[]`.
6. **Reproduce it yourself:** run `scripts/webhook-receiver.mjs` behind a tunnel to see exactly what arrives.

## 3. Template problems

| Symptom | Check |
|---|---|
| 132001 "does not exist" | The exact template name, the **language code exactly as approved** (`en` and `en_US` are different), and that the status is APPROVED |
| 132000 parameter count | Count the `{{n}}` placeholders in each component (header, body, buttons) and send one value per placeholder. `diagnose.mjs --placeholders N` checks the body. |
| 132012 parameter format | A media header needs a media object, not text. Currency and date parameters need the expected format. |
| 132015 paused / 132016 disabled | Low quality ratings from users. Paused: edit and resubmit. Disabled: create a new template with different content. |
| Rejected at review | Wrong category (marketing content submitted as utility), variables at the very start or end, unclear sample values, or content against the WhatsApp Business Policy |

## 4. Rate limits

- **130429:** the number's throughput limit was reached. Queue sends and retry with backoff; don't fire everything in parallel.
- **131056:** too many messages to the **same** user in a short time. Space them out. Other recipients aren't affected.

## 5. Account, auth and billing

- **0 / 190:** an expired or invalid token or API key. Regenerate it and update the integration.
- **368 / 131031:** the account is restricted or locked. Check the account status and the policy notice, then escalate. Don't promise a timeline.
- **131042:** a billing problem on the account (credit line, currency, time zone, suspension). The account owner has to fix it.
- **133010:** the number isn't registered yet. Finish registration.

## 6. Escalate when

- 131000 / 131016 keep happening after retries. Check the status page, and collect `wamid`s, timestamps and request bodies.
- Several unrelated customers report the same error at the same time, which suggests a platform incident.
- The customer disputes a policy restriction.

Every escalation should include:
- the WABA ID and phone number ID
- the `wamid`s, UTC timestamps and exact error codes
- what you already checked
