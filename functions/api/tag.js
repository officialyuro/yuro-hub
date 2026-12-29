// Cloudflare Pages Function: tags an already-confirmed subscriber with a lead-magnet tag and adds them to its form
// (used when a returning subscriber asks for a new free guide, so no second sign-up is needed).
// Only tags listed in TAGS can be applied, and only to subscribers who are already active.
const TAGS = { outlook: 27452262, survival: 27890280, portfolios: 27890292, stack: 27890406 }; // lm-2027-outlook, lm-ai-survival, lm-2027-portfolios
const FORMS = { outlook: 10341226, survival: 10386281, portfolios: 10386292, stack: 10386321 }; // "YURO Library · The 2027 Outlook" form, 9 Model Portfolios form
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export async function onRequestPost({ request, env }) {
  let body; try { body = await request.json(); } catch (e) { return J({ ok: false }, 400); }
  const email = String(body.email || '').trim().toLowerCase(), tagId = TAGS[body.tag];
  if ((body.tag && !tagId) || email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return J({ ok: false }, 400);
  if (!env.KIT_API_KEY) return J({ ok: false });
  const H = { 'X-Kit-Api-Key': env.KIT_API_KEY, Accept: 'application/json', 'Content-Type': 'application/json' };
  try {
    const r = await fetch('https://api.kit.com/v4/subscribers?status=active&email_address=' + encodeURIComponent(email), { headers: H });
    const sub = r.ok ? ((await r.json()).subscribers || [])[0] : null;
    if (!sub) return J({ ok: false });
    // Fill in a missing name (never overwrite one) and record a ticked "email me new guides" box.
    const clean = v => String(v || '').replace(/[<>{}\u0000-\u001f]/g, '').trim().slice(0, 60);
    const first = clean(body.first), last = clean(body.last), have = sub.fields || {}, up = {}, fields = {};
    if (first && !sub.first_name) up.first_name = first;
    if (last && !have.last_name) fields.last_name = last;
    if (body.updates === 'yes' && have.updates !== 'yes') fields.updates = 'yes';
    if (Object.keys(fields).length) up.fields = fields;
    if (Object.keys(up).length) await fetch(`https://api.kit.com/v4/subscribers/${sub.id}`, { method: 'PUT', headers: H, body: JSON.stringify({ email_address: sub.email_address, ...up }) });
    if (!tagId) return J({ ok: true });
    const t = await fetch(`https://api.kit.com/v4/tags/${tagId}/subscribers/${sub.id}`, { method: 'POST', headers: H, body: '{}' });
    const f = FORMS[body.tag] ? await fetch(`https://api.kit.com/v4/forms/${FORMS[body.tag]}/subscribers/${sub.id}`, { method: 'POST', headers: H, body: '{}' }) : { ok: true };
    return J({ ok: t.ok && f.ok });
  } catch (e) { return J({ ok: false }); }
}
