import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { writeHeapSnapshot } from "node:v8";
import { handleAuditPreview, resetPreviewRateLimit } from "../lib/audit-preview";

/** Obvious placeholder. This is not a credential. */
const PLACEHOLDER_KEY = "sk-test-placeholder";

/**
 * Probe ceiling, not an allowed budget. A single address must be refused
 * before this many paid calls. The product's hourly allowance is well under it.
 */
const PROBE_CEILING = 16;

const REAL_HOP = "203.0.113.77";
const FORGED_PREFIX = "198.51.100.";
const BURST = 160;

const cleanWorkflows = [
  {
    name: "Booking replies",
    handles: "A draft reply prepared from the notes the team already uses.",
    person: "A person reads the draft and sends it.",
    tools: "Email and the booking calendar.",
  },
  {
    name: "Follow-up after a visit",
    handles: "A follow-up note prepared from the last conversation.",
    person: "A person approves the note before it goes out.",
    tools: "Email and a shared spreadsheet.",
  },
];

function previewRequest(forwardedFor: string): Request {
  return new Request("http://localhost/api/audit-preview", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": forwardedFor,
    },
    body: JSON.stringify({
      industry: "Hospitality",
      drains: "We rewrite booking replies from scratch every day.",
      weekly_time: "The follow-up after a tasting.",
      company_website: "",
    }),
  });
}

function modelResponse(): Response {
  return new Response(
    JSON.stringify({
      choices: [{ message: { content: JSON.stringify({ workflows: cleanWorkflows }) } }],
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

function isPaidPreviewCall(input: RequestInfo | URL, init?: RequestInit): boolean {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const headerSource = init?.headers ?? (input instanceof Request ? input.headers : undefined);
  const headers = new Headers(headerSource);
  return url.startsWith("https://api.openai.com/") || headers.has("authorization");
}

function countingFetch(): { fetchImpl: typeof fetch; paidCalls: () => number } {
  let paid = 0;
  const fetchImpl: typeof fetch = async (input, init) => {
    if (isPaidPreviewCall(input, init)) paid += 1;
    return modelResponse();
  };
  return { fetchImpl, paidCalls: () => paid };
}

/**
 * Header the preview handler sees after the edge proxy appends the connecting
 * address. The left-hand value is chosen by the caller. The right-hand value
 * stays the same for one client.
 */
function forwardedFor(callerHop: string): string {
  return `${callerHop}, ${REAL_HOP}`;
}

async function paidCallsFor(callerHop: (index: number) => string): Promise<number> {
  resetPreviewRateLimit();
  const counter = countingFetch();
  const previousFetch = globalThis.fetch;
  globalThis.fetch = counter.fetchImpl;
  try {
    for (let index = 0; index < PROBE_CEILING; index += 1) {
      const before = counter.paidCalls();
      const response = await handleAuditPreview(previewRequest(forwardedFor(callerHop(index))), {
        env: { ...process.env, OPENAI_API_KEY: PLACEHOLDER_KEY },
        fetchImpl: counter.fetchImpl,
      });
      await response.arrayBuffer();
      if (counter.paidCalls() === before) return counter.paidCalls();
    }
    return counter.paidCalls();
  } finally {
    globalThis.fetch = previousFetch;
    resetPreviewRateLimit();
  }
}

function childEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  // The test runner marks this process as its child. A nested `node --test`
  // would then exit without running the file.
  delete env.NODE_TEST_CONTEXT;
  return env;
}

function collectGarbage(): void {
  const gc = (globalThis as { gc?: () => void }).gc;
  if (!gc) throw new Error("heap snapshot requires node --expose-gc");
  gc();
  gc();
}

function retainedForgedAddresses(): number {
  collectGarbage();
  const directory = mkdtempSync(join(tmpdir(), "preview-heap-"));
  const path = join(directory, "heap.heapsnapshot");
  try {
    writeHeapSnapshot(path);
    const text = readFileSync(path, "utf8");
    let count = 0;
    let index = 0;
    while ((index = text.indexOf(FORGED_PREFIX, index)) !== -1) {
      count += 1;
      index += FORGED_PREFIX.length;
    }
    return count;
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

async function burstForgedAddresses(count: number): Promise<void> {
  const counter = countingFetch();
  for (let index = 0; index < count; index += 1) {
    const callerHop = `${FORGED_PREFIX}${index % 200}.${Math.floor(index / 200)}`;
    const response = await handleAuditPreview(previewRequest(forwardedFor(callerHop)), {
      env: { ...process.env, OPENAI_API_KEY: PLACEHOLDER_KEY },
      fetchImpl: counter.fetchImpl,
    });
    await response.arrayBuffer();
  }
}

describe("audit preview client address", { concurrency: 1 }, () => {
  it("does not grant extra paid previews when the caller rotates the forwarded address", async () => {
    const stable = await paidCallsFor(() => REAL_HOP);
    const spoofed = await paidCallsFor((index) => `192.0.2.${index}`);
    assert.ok(
      stable > 0 && stable < PROBE_CEILING,
      `one client must be refused before ${PROBE_CEILING} paid preview calls, saw ${stable}`,
    );
    assert.ok(
      spoofed <= stable,
      `rotating the client-supplied forwarded hop made ${spoofed} paid preview calls; one client made ${stable}`,
    );
  });

  it("does not retain a preview counter for every spoofed forwarded address", () => {
    const gc = (globalThis as { gc?: () => void }).gc;
    if (!gc) {
      const result = spawnSync(
        process.execPath,
        [
          "--expose-gc",
          "--import",
          "tsx",
          "--test",
          "--test-name-pattern",
          "^does not retain a preview counter for every spoofed forwarded address$",
          fileURLToPath(import.meta.url),
        ],
        {
          cwd: process.cwd(),
          encoding: "utf8",
          env: childEnv(),
        },
      );
      assert.equal(
        result.status,
        0,
        `retention check failed\n${result.stdout ?? ""}\n${result.stderr ?? ""}`,
      );
      return;
    }

    resetPreviewRateLimit();
    collectGarbage();
    const before = retainedForgedAddresses();
    return burstForgedAddresses(BURST).then(() => {
      const after = retainedForgedAddresses();
      const retained = after - before;
      resetPreviewRateLimit();
      assert.ok(
        retained < BURST / 2,
        `a burst of ${BURST} forged forwarded addresses left ${retained} copies of those addresses reachable`,
      );
    });
  });
});
