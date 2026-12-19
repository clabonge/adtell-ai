const ADDRESS = /^[0-9a-f.:]{2,45}$/i;

function attestedAddress(value: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  if (!ADDRESS.test(trimmed)) return null;
  return trimmed.toLowerCase();
}

function lastForwardedHop(value: string | null): string | null {
  if (!value) return null;
  const hops = value.split(",");
  for (let index = hops.length - 1; index >= 0; index -= 1) {
    const hop = hops[index]?.trim() ?? "";
    if (hop) return hop.slice(0, 64);
  }
  return null;
}

/**
 * Address used to key rate limits.
 *
 * Production traffic reaches Render through Cloudflare, which sets
 * CF-Connecting-IP and True-Client-IP to the connecting client. Those headers
 * win when present. If neither is set, the last X-Forwarded-For hop is used:
 * Render's proxy appends that hop from the connection it accepted, while
 * earlier hops are whatever the caller sent. The first X-Forwarded-For entry
 * is never trusted. Requests share the "unknown" bucket only when no IP
 * header is present at all.
 */
export function clientAddress(request: Request): string {
  const cloudflare = attestedAddress(request.headers.get("cf-connecting-ip"));
  if (cloudflare) return cloudflare;
  const trueClient = attestedAddress(request.headers.get("true-client-ip"));
  if (trueClient) return trueClient;
  const forwarded = lastForwardedHop(request.headers.get("x-forwarded-for"));
  if (forwarded) return forwarded;
  return "unknown";
}
