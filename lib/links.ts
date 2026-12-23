/**
 * Public base URL for links in e-mails. APP_URL wins; otherwise the request's own origin.
 * The one-time code goes in the URL *fragment* (`#code=…`): it is never sent to servers, proxies
 * or access logs, and a mail scanner that just GETs the link cannot use it up.
 */
export function appOrigin(request: Request): string {
  const fixed = process.env.APP_URL?.trim().replace(/\/+$/, "");
  if (fixed) return fixed;
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? url.host;
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return `${proto}://${host}`;
}
