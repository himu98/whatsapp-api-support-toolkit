// Common WhatsApp Cloud API error codes, written up for support work.
// Titles and meanings follow Meta's error code reference (wording shortened for support use):
// https://developers.facebook.com/documentation/business-messaging/whatsapp/support/error-codes
// "retry": "no" = retrying will fail the same way, "later" = wait then retry, "yes" = safe to retry.

export const ERRORS = {
  0:      { area: 'auth', title: 'Authentication failed', cause: 'Access token expired, invalidated or blocked.', fix: 'Generate a new token / API key and update the integration.', retry: 'no' },
  3:      { area: 'auth', title: 'Capability or permission issue', cause: 'The token lacks a permission this endpoint needs.', fix: 'Check the token permissions in the access token debugger.', retry: 'no' },
  10:     { area: 'auth', title: 'Permission denied', cause: 'Permission not granted or removed, or the app is not eligible for this endpoint.', fix: 'Re-grant permissions and check eligibility.', retry: 'no' },
  100:    { area: 'request', title: 'Invalid parameter', cause: 'Unsupported or misspelled parameter in the request.', fix: 'Compare the request body with the endpoint reference, field by field.', retry: 'no' },
  190:    { area: 'auth', title: 'Access token expired', cause: 'The token used for the request has expired.', fix: 'Get a new token and update the integration.', retry: 'no' },
  368:    { area: 'account', title: 'Temporarily blocked for policy violations', cause: 'The WhatsApp Business Account is restricted or disabled for a policy violation.', fix: 'Check account status and the policy enforcement notice; escalate if the customer disputes it.', retry: 'no' },
  130429: { area: 'throughput', title: 'Rate limit hit', cause: 'Cloud API throughput limit for the number was reached.', fix: 'Slow down sending (queue with backoff) and retry later.', retry: 'later' },
  130472: { area: 'marketing', title: "User's number is part of an experiment", cause: 'Meta held back this marketing message as part of a marketing message experiment.', fix: 'Expected behaviour; nothing to fix. Explain it to the customer.', retry: 'no' },
  131000: { area: 'platform', title: 'Something went wrong', cause: 'Unknown error while sending.', fix: 'Retry. If it keeps happening, collect message IDs and timestamps and escalate.', retry: 'yes' },
  131005: { area: 'auth', title: 'Access denied', cause: 'Permission not granted or removed.', fix: 'Check permissions on the token.', retry: 'no' },
  131008: { area: 'request', title: 'Required parameter is missing', cause: 'The request is missing a required field.', fix: 'Add the missing field (see error_data.details).', retry: 'no' },
  131009: { area: 'request', title: 'Parameter value is not valid', cause: 'A field has a value the API does not accept.', fix: 'Check allowed values for that field (see error_data.details).', retry: 'no' },
  131016: { area: 'platform', title: 'Service unavailable', cause: 'Temporary platform problem.', fix: 'Check the WhatsApp Business Platform status page, then retry.', retry: 'later' },
  131021: { area: 'request', title: 'Recipient cannot be sender', cause: 'The "to" number is the business number itself.', fix: 'Send to a different number.', retry: 'no' },
  131026: { area: 'recipient', title: 'Message undeliverable', cause: 'Recipient is not on WhatsApp, has not accepted the latest terms, or uses an old WhatsApp version.', fix: 'Ask the end user, through another channel, to check they use WhatsApp on that number, accept the terms and update the app.', retry: 'no' },
  131031: { area: 'account', title: 'Account has been locked', cause: 'Account restricted for a policy violation, or data did not match (for example a wrong two-step PIN).', fix: 'Check account health and the PIN; escalate policy cases.', retry: 'no' },
  131042: { area: 'billing', title: 'Business eligibility payment issue', cause: 'Payment method problem: credit line over limit or inactive, currency or time zone not set, or account suspended.', fix: 'Customer must fix billing in Meta Business settings (or with the partner, if the partner bills).', retry: 'no' },
  131047: { area: 'window', title: 'Re-engagement message', cause: 'More than 24 hours since the user last messaged, so the customer service window is closed.', fix: 'Send an approved template message instead of free text.', retry: 'no' },
  131049: { area: 'marketing', title: 'Not delivered to maintain healthy ecosystem engagement', cause: 'Meta limited marketing messages to this user.', fix: 'Do not resend straight away; wait at least 24 hours. Review marketing frequency.', retry: 'later' },
  131050: { area: 'marketing', title: 'User stopped marketing messages', cause: 'The user opted out of marketing messages from this business.', fix: 'Do not retry. Respect the opt-out (user_preferences webhook).', retry: 'no' },
  131051: { area: 'request', title: 'Unsupported message type', cause: 'The message type is not supported.', fix: 'Use a supported message type.', retry: 'no' },
  131052: { area: 'media', title: 'Media download error', cause: 'Media sent by the user could not be downloaded.', fix: 'Check error_data.details; ask the user to resend the file another way.', retry: 'no' },
  131053: { area: 'media', title: 'Media upload error', cause: 'Media could not be uploaded, for example an unsupported MIME type.', fix: 'Check error_data.details and the supported media types and sizes.', retry: 'no' },
  131056: { area: 'throughput', title: 'Pair rate limit hit', cause: 'Too many messages from this business number to the same user in a short time.', fix: 'Wait before messaging that user again. Other users are not affected.', retry: 'later' },
  131057: { area: 'account', title: 'Account in maintenance mode', cause: 'The business account is in maintenance, for example a throughput upgrade.', fix: 'Wait and retry later.', retry: 'later' },
  132000: { area: 'template', title: 'Template parameter count mismatch', cause: 'The number of variables sent does not match the template.', fix: 'Send exactly one value per {{n}} placeholder, in each component.', retry: 'no' },
  132001: { area: 'template', title: 'Template does not exist', cause: 'No approved template with that name in that language.', fix: 'Check the template name, language code (e.g. en vs en_US) and approval status.', retry: 'no' },
  132005: { area: 'template', title: 'Template hydrated text too long', cause: 'Translated text is too long.', fix: 'Shorten the translation / variable values.', retry: 'no' },
  132007: { area: 'template', title: 'Template format character policy violated', cause: 'Template content breaks a WhatsApp policy.', fix: 'Review the template against the template guidelines and resubmit.', retry: 'no' },
  132012: { area: 'template', title: 'Template parameter format mismatch', cause: 'A variable value is in the wrong format.', fix: 'Match the format the template expects (e.g. currency, date, media header).', retry: 'no' },
  132015: { area: 'template', title: 'Template is paused', cause: 'Template paused for low quality.', fix: 'Edit the template to improve quality and wait for approval.', retry: 'no' },
  132016: { area: 'template', title: 'Template is disabled', cause: 'Template was paused too many times and is now permanently disabled.', fix: 'Create a new template with different content.', retry: 'no' },
  133010: { area: 'account', title: 'Phone number not registered', cause: 'The business phone number is not registered on the platform.', fix: 'Finish registering the number, then retry.', retry: 'no' },
  135000: { area: 'request', title: 'Generic user error', cause: 'Unknown error with the request parameters.', fix: 'Check the request against the reference; escalate with the request body if it continues.', retry: 'no' },
};

export const AREA_LABELS = {
  auth: 'Credentials / permissions', request: 'Request format', account: 'Business account status',
  billing: 'Billing', throughput: 'Rate limits', marketing: 'Marketing message limits',
  recipient: 'End user side', window: 'Customer service window', template: 'Message template',
  media: 'Media', platform: 'Platform / temporary',
};

export function explainError(code) {
  const e = ERRORS[Number(code)];
  if (!e) return { code: Number(code), known: false, title: 'Unknown code', cause: 'Not in this catalogue.', fix: "Look the code up in Meta's error code reference, then add it here.", retry: 'unknown', area: 'unknown' };
  return { code: Number(code), known: true, ...e, areaLabel: AREA_LABELS[e.area] };
}
