/**
 * Address of the connecting client, for rate limits.
 *
 * Render's proxy appends the address it accepted the connection from to the end
 * of X-Forwarded-For. Everything to the left of that hop is whatever the caller
 * sent, so only the last hop can be trusted.
 */
export function clientAddress(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const hops = forwarded?.split(",") ?? [];
  const last = hops[hops.length - 1]?.trim();
  if (last) return last.slice(0, 64);
  return "unknown";
}
