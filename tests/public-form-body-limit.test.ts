import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { POST as postAudit } from "../app/api/audit/route";
import { POST as postLogin } from "../app/admin/api/login/route";
import { handleAuditPreview } from "../lib/audit-preview";
import { resetCrmDatabaseForTests } from "../lib/crm/db";
import { hashPassword } from "../lib/crm/password";
import { startTestDatabase, type TestDatabase } from "./helpers";

// Larger than the public form caps, small enough to run in a test process.
const OVERSIZED_BYTES = 1_000_000;
const CHUNK_BYTES = 4_096;

type CountedBody = { bytes: number };

function countingStream(totalBytes: number, read: CountedBody): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      if (read.bytes >= totalBytes) {
        controller.close();
        return;
      }
      const size = Math.min(CHUNK_BYTES, totalBytes - read.bytes);
      controller.enqueue(new Uint8Array(size).fill(0x61));
      read.bytes += size;
    },
  });
}

function streamingRequest(url: string, headers: HeadersInit, totalBytes: number): { request: Request; read: CountedBody } {
  const read: CountedBody = { bytes: 0 };
  const request = new Request(url, {
    method: "POST",
    headers,
    body: countingStream(totalBytes, read),
    duplex: "half",
  } as RequestInit);
  return { request, read };
}

async function refusedWithoutRetaining(run: Promise<Response>, read: CountedBody, totalBytes: number): Promise<void> {
  let response: Response | undefined;
  let thrown: unknown;
  try {
    response = await run;
  } catch (err) {
    thrown = err;
  }
  const status = response ? response.status : "aborted";
  assert.ok(
    read.bytes * 4 < totalBytes,
    `the handler retained ${read.bytes} bytes of a ${totalBytes}-byte body before responding ${status}`,
  );
  if (response) {
    assert.ok(response.status >= 400 && response.status < 500, `expected a refusal, got ${response.status}`);
    await response.arrayBuffer().catch(() => undefined);
    return;
  }
  assert.ok(thrown instanceof Error, "the oversized body was neither refused nor aborted");
}

describe("public form body limits", () => {
  it("does not retain an audit body that omits Content-Length", async () => {
    const { request, read } = streamingRequest("http://127.0.0.1/api/audit", { "content-type": "application/json" }, OVERSIZED_BYTES);
    assert.equal(request.headers.get("content-length"), null);
    await refusedWithoutRetaining(postAudit(request), read, OVERSIZED_BYTES);
  });

  it("does not retain an audit body whose Content-Length is under the cap", async () => {
    const { request, read } = streamingRequest(
      "http://127.0.0.1/api/audit",
      { "content-type": "application/json", "content-length": "1000" },
      OVERSIZED_BYTES,
    );
    await refusedWithoutRetaining(postAudit(request), read, OVERSIZED_BYTES);
  });

  it("still accepts a small audit body", async () => {
    const response = await postAudit(
      new Request("http://127.0.0.1/api/audit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "Ada", email: "ada@example.com" }),
      }),
    );
    assert.notEqual(response.status, 413);
    assert.ok(response.status < 500);
  });

  it("still accepts a small chunked audit body", async () => {
    const { request, read } = streamingRequest(
      "http://127.0.0.1/api/audit",
      { "content-type": "application/json" },
      64,
    );
    const response = await postAudit(request);
    assert.equal(read.bytes, 64);
    assert.notEqual(response.status, 413);
    assert.ok(response.status < 500);
  });

  it("does not retain an audit preview body that omits Content-Length", async () => {
    const { request, read } = streamingRequest(
      "http://127.0.0.1/api/audit-preview",
      { "content-type": "application/json" },
      OVERSIZED_BYTES,
    );
    assert.equal(request.headers.get("content-length"), null);
    await refusedWithoutRetaining(handleAuditPreview(request), read, OVERSIZED_BYTES);
  });

  it("does not retain an audit preview body with a large Content-Length", async () => {
    const { request, read } = streamingRequest(
      "http://127.0.0.1/api/audit-preview",
      { "content-type": "application/json", "content-length": String(OVERSIZED_BYTES) },
      OVERSIZED_BYTES,
    );
    await refusedWithoutRetaining(handleAuditPreview(request), read, OVERSIZED_BYTES);
  });

  it("still accepts a small audit preview body", async () => {
    const response = await handleAuditPreview(
      new Request("http://127.0.0.1/api/audit-preview", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ company: "Northwind", drains: "Retyping orders." }),
      }),
    );
    assert.notEqual(response.status, 413);
    assert.ok(response.status < 500);
  });
});

describe("CRM sign-in body limit", () => {
  let database: TestDatabase;
  const previousEnv = { ...process.env };

  before(async () => {
    database = await startTestDatabase();
    process.env.DATABASE_URL = database.url;
    process.env.CRM_SESSION_SECRET = "test-session-secret-with-32-characters";
    process.env.CRM_OWNER_EMAIL = "owner@example.com";
    process.env.CRM_OWNER_PASSWORD_HASH = await hashPassword("placeholder-password");
    await resetCrmDatabaseForTests();
  });

  after(async () => {
    await resetCrmDatabaseForTests();
    await database.stop();
    process.env = previousEnv;
  });

  it("does not retain an oversized sign-in body", async () => {
    const { request, read } = streamingRequest(
      "http://127.0.0.1/admin/api/login",
      {
        accept: "application/json",
        origin: "http://127.0.0.1",
        host: "127.0.0.1",
        "content-type": "application/x-www-form-urlencoded",
        "x-forwarded-for": "203.0.113.44",
      },
      OVERSIZED_BYTES,
    );
    assert.equal(request.headers.get("content-length"), null);
    await refusedWithoutRetaining(postLogin(request), read, OVERSIZED_BYTES);
  });

  it("does not treat a normal-sized sign-in attempt as too large", async () => {
    const response = await postLogin(
      new Request("http://127.0.0.1/admin/api/login", {
        method: "POST",
        headers: {
          accept: "application/json",
          origin: "http://127.0.0.1",
          host: "127.0.0.1",
          "content-type": "application/x-www-form-urlencoded",
          "x-forwarded-for": "203.0.113.45",
        },
        body: "email=owner@example.com&password=wrong-password-value",
      }),
    );
    assert.notEqual(response.status, 413);
    assert.equal(response.status, 401);
  });
});
