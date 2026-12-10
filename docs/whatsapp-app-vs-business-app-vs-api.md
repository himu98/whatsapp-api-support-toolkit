# WhatsApp vs WhatsApp Business App vs WhatsApp Business API

| | WhatsApp (standard app) | WhatsApp Business App | WhatsApp Business Platform (API) |
|---|---|---|---|
| For | Personal chats | Small businesses replying by hand | Companies and software platforms that message at scale or connect WhatsApp to their own systems |
| Interface | Phone app | Phone app plus linked devices | No app. You connect through Meta's Cloud API directly, or through a provider such as 360dialog, and plug it into a CRM, helpdesk or chatbot |
| Business features | None | Business profile, catalogue, labels, quick replies, greeting and away messages | Everything is programmable: automation, chatbots, many agents on one number, webhooks for every message and status |
| Starting a conversation | Anyone can message anyone | Free, manual | The user must have opted in. Outside the 24-hour customer service window, only **approved template messages** can be sent |
| Cost | Free | Free | Paid per delivered message by category (marketing, utility, authentication, service), set by Meta, plus the provider's fee |
| Scale | One person | One business, a handful of devices | High throughput, campaigns within Meta's limits |

## Key ideas

- **The 24-hour customer service window** opens when the user messages (or calls) the business, and resets each time they do. While it's open, the business can send free-form messages. Outside it, the business needs an approved template.
- **Templates** are pre-approved messages in a category (marketing, utility or authentication), with `{{n}}` variables.
- **Pricing changes:**
  - Meta moved to per-message pricing on 1 July 2025.
  - Since 1 October 2026, service (non-template) messages are charged after 1,000 free ones per number per month.
  - Utility templates sent inside an open window are no longer free.
  - Always check Meta's pricing page before quoting numbers to a customer.
- **Coexistence:** a business can keep using the Business App and also connect the same number to the Cloud API, for example through 360dialog. App messages are echoed to the webhook. Limits: up to 20 messages per second, no Official Business Account badge, and some app features are turned off.

Sources: Meta's WhatsApp Business Platform pricing and error code docs; 360dialog's coexistence and messaging docs (checked December 2026).
