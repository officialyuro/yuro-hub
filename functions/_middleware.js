// Send every visit on the old or www address to https://yurohq.com (same path and query).
export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.hostname === 'officialyuro.pages.dev' || url.hostname === 'www.yurohq.com') {
    url.hostname = 'yurohq.com'; url.protocol = 'https:'; url.port = '';
    return Response.redirect(url.toString(), 301);
  }
  return next();
}
