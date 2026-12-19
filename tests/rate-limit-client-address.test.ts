import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clientAddress } from "../lib/client-address";

function requestWith(headers: Record<string, string>): Request {
  return new Request("http://127.0.0.1/api/audit-preview", { headers });
}

describe("client address", () => {
  it("ignores a spoofed first X-Forwarded-For hop and uses the last Render hop", () => {
    assert.equal(
      clientAddress(requestWith({ "x-forwarded-for": "198.51.100.1, 203.0.113.10" })),
      "203.0.113.10",
    );
    assert.equal(
      clientAddress(requestWith({ "x-forwarded-for": "198.51.100.99, 203.0.113.10" })),
      "203.0.113.10",
    );
    assert.equal(
      clientAddress(requestWith({ "x-forwarded-for": " 198.51.100.7 , , 203.0.113.11 " })),
      "203.0.113.11",
    );
  });

  it("prefers CF-Connecting-IP over True-Client-IP and X-Forwarded-For", () => {
    assert.equal(
      clientAddress(
        requestWith({
          "cf-connecting-ip": "203.0.113.20",
          "true-client-ip": "203.0.113.21",
          "x-forwarded-for": "198.51.100.8, 192.0.2.8",
        }),
      ),
      "203.0.113.20",
    );
  });

  it("uses True-Client-IP when CF-Connecting-IP is missing", () => {
    assert.equal(
      clientAddress(
        requestWith({
          "true-client-ip": "203.0.113.22",
          "x-forwarded-for": "198.51.100.9, 192.0.2.9",
        }),
      ),
      "203.0.113.22",
    );
  });

  it("falls back to the last X-Forwarded-For hop when Cloudflare headers are absent", () => {
    assert.equal(clientAddress(requestWith({ "x-forwarded-for": "203.0.113.30" })), "203.0.113.30");
    assert.equal(
      clientAddress(requestWith({ "x-forwarded-for": "198.51.100.10, 203.0.113.31" })),
      "203.0.113.31",
    );
  });

  it("does not collapse visitors when only one IP header is present", () => {
    assert.equal(clientAddress(requestWith({ "cf-connecting-ip": "203.0.113.40" })), "203.0.113.40");
    assert.equal(clientAddress(requestWith({ "true-client-ip": "203.0.113.41" })), "203.0.113.41");
    assert.equal(clientAddress(requestWith({ "x-forwarded-for": "203.0.113.42" })), "203.0.113.42");
    assert.notEqual(
      clientAddress(requestWith({ "x-forwarded-for": "203.0.113.42" })),
      clientAddress(requestWith({ "x-forwarded-for": "203.0.113.43" })),
    );
  });

  it("uses the unknown bucket only when no IP header exists", () => {
    assert.equal(clientAddress(requestWith({})), "unknown");
    assert.equal(clientAddress(requestWith({ "x-forwarded-for": " , " })), "unknown");
  });

  it("skips a malformed Cloudflare header and keeps a later attested address", () => {
    assert.equal(
      clientAddress(
        requestWith({
          "cf-connecting-ip": "not-an-ip",
          "true-client-ip": "203.0.113.50",
          "x-forwarded-for": "198.51.100.11, 192.0.2.11",
        }),
      ),
      "203.0.113.50",
    );
  });
});
