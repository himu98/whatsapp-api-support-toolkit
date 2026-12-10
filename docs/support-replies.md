# Support reply drafts

Short, specific and in plain language. Adjust the details for each ticket.

**131047, window closed**
> Hi [name], the message to +[number] failed with error 131047. It was sent as free text more than 24 hours after that customer last messaged you, and WhatsApp only allows free text inside that 24-hour window. Please resend it as an approved template (for example your `[template_name]` template). Once the customer replies, you can use free text again for the next 24 hours.

**131026, undeliverable**
> Hi [name], WhatsApp reported error 131026 for +[number]. This usually means the number isn't on WhatsApp, the person hasn't accepted WhatsApp's latest terms, or their app is very out of date. Nothing on your side or ours can force delivery here, so the best step is to reach them by email or SMS and ask them to check their WhatsApp.

**132000, template parameters**
> Hi [name], the `[template_name]` template has [N] variables in the body, but the request sent [M]. WhatsApp needs exactly one value per `{{n}}` placeholder, so it returned error 132000. Here's the corrected `components` block: [snippet]. Sending it with this should work.

**Webhook not receiving**
> Hi [name], your webhook is set to `[url]`. When we send a test event, it responds with [status / time]. WhatsApp needs an HTTPS URL that returns 200 quickly to every event, and treats anything else as a failed delivery that it retries later. Could you check [the specific finding, e.g. the 301 redirect / the auth middleware returning 401] and let me know once it's changed? I'll send another test right away.

**131049, marketing limit**
> Hi [name], error 131049 means WhatsApp limited how many marketing messages this person receives, to protect their experience. It isn't a problem with your account. Please don't resend straight away: wait at least 24 hours, and consider sending marketing messages to this audience less often.
