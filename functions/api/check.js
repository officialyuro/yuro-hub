// Cloudflare Pages Function: tells the sign-up form whether an email is already a confirmed subscriber.
// Needs the secret KIT_API_KEY (Kit v4 API key) set in Cloudflare Pages > Settings > Variables and Secrets.
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export async function onRequestGet({ request, env }) {
  const email = (new URL(request.url).searchParams.get('email') || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return J({ status: 'unknown' }, 400);
  if (!env.KIT_API_KEY) return J({ status: 'unknown' });
  try {
    const r = await fetch('https://api.kit.com/v4/subscribers?status=all&email_address=' + encodeURIComponent(email),
      { headers: { 'X-Kit-Api-Key': env.KIT_API_KEY, Accept: 'application/json' } });
    if (!r.ok) return J({ status: 'unknown' });
    const d = await r.json();
    const sub = (d.subscribers || [])[0];
    return J({ status: sub ? sub.state : 'none' });
  } catch (e) { return J({ status: 'unknown' }); }
}
