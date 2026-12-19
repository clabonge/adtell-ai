const ADDRESS = /^[0-9a-f.:]{2,45}$/i;

/**
 * The address used to key rate limits. Render serves public traffic through
 * Cloudflare, which sets CF-Connecting-IP and True-Client-IP to the connecting
 * client and refuses caller-supplied values. X-Forwarded-For is ignored: the
 * edge keeps whatever list the caller sends and only appends to it, so any
 * entry a caller can place there would let them pick a fresh bucket per request.
 * Requests without an attested address share one bucket.
 */
export function clientAddress(request: Request): string {
  for (const name of ["cf-connecting-ip", "true-client-ip"]) {
    const value = request.headers.get(name)?.trim() ?? "";
    if (ADDRESS.test(value)) return value.toLowerCase();
  }
  return "unknown";
}
