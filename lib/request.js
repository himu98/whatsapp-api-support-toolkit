// Pre-flight checks for a send-message request body (POST /messages).
// Catches the mistakes that cause most 100 / 131008 / 131009 / 132000 errors.
export function checkSendRequest(body, { templatePlaceholders } = {}) {
  const problems = [];
  const warn = [];
  if (!body || typeof body !== 'object') return { ok: false, problems: ['Body is not a JSON object.'], warnings: [] };

  if (body.messaging_product !== 'whatsapp') problems.push('messaging_product must be "whatsapp".');
  if (!body.to) problems.push('"to" (recipient phone number) is missing.');
  else {
    const digits = String(body.to).replace(/^\+/, '');
    if (!/^\d{8,15}$/.test(digits)) problems.push(`"to" should be the full international number, digits only (got "${body.to}").`);
    if (String(body.to).startsWith('00')) warn.push('"to" starts with 00; use the country code without the international prefix.');
  }
  const type = body.type || 'text';
  if (!body[type]) problems.push(`type is "${type}" but there is no "${type}" object in the body.`);

  if (type === 'text' && body.text) {
    if (!body.text.body) problems.push('text.body is empty.');
    else if (body.text.body.length > 4096) problems.push(`text.body is ${body.text.body.length} characters; the limit is 4096.`);
    warn.push('Free-form text only reaches the user inside an open 24-hour customer service window; otherwise send a template.');
  }

  if (type === 'template' && body.template) {
    const t = body.template;
    if (!t.name) problems.push('template.name is missing.');
    if (!t.language?.code) problems.push('template.language.code is missing (e.g. "en" or "en_US"; it must match the approved language exactly).');
    const sent = (t.components || [])
      .filter((c) => c.type === 'body')
      .reduce((n, c) => n + (c.parameters || []).length, 0);
    if (typeof templatePlaceholders === 'number' && sent !== templatePlaceholders) {
      problems.push(`Template body has ${templatePlaceholders} placeholder(s) but ${sent} parameter(s) were sent; this returns error 132000.`);
    }
    for (const c of t.components || []) {
      for (const p of c.parameters || []) {
        if (p.type === 'text' && (p.text === undefined || p.text === '')) problems.push(`Empty text parameter in the ${c.type} component.`);
      }
    }
  }
  return { ok: problems.length === 0, problems, warnings: warn };
}
