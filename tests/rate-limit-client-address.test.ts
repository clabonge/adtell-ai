import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { randomUUID } from "node:crypto";
import { POST as login } from "../app/admin/api/login/route";
import { POST as submitAudit } from "../app/api/audit/route";
import { handleAuditPreview, resetPreviewRateLimit } from "../lib/audit-preview";
import { resetCrmDatabaseForTests } from "../lib/crm/db";
import { hashPassword } from "../lib/crm/password";
import { auditRateWindows, loginRateWindows } from "../lib/crm/rate-limit";
import { inquiries, notificationJobs } from "../lib/crm/schema";
import { startTestDatabase, type TestDatabase } from "./helpers";

/**
 * Public requests reach this app through Cloudflare and Render's load balancer.
 * Cloudflare keeps a caller-supplied X-Forwarded-For list and appends the
 * connecting address. The attested client address is CF-Connecting-IP.
 * These requests are what the origin receives: a stable attested client, a
 * caller-chosen leftmost X-Forwarded-For value, and the appended hops.
 */
const EDGE = "198.51.100.10";

function attestedRequest(
  url: string,
  realClient: string,
  spoof: string,
  init: { method?: string; headers?: Record<string, string>; body?: string },
) {
  return new Request(url, {
    method: init.method ?? "POST",
    headers: {
      origin: "http://127.0.0.1",
      host: "127.0.0.1",
      "cf-connecting-ip": realClient,
      "true-client-ip": realClient,
      "x-forwarded-for": `${spoof}, ${realClient}, ${EDGE}`,
      ...init.headers,
    },
    body: init.body,
  });
}

function tightestCap(windows: { max: number }[]): number {
  return Math.min(...windows.map((window) => window.max));
}

async function bucketCount(database: TestDatabase) {
  const rows = await database.crm.sql<{ count: number }[]>`
    select count(*)::int as count from rate_buckets
  `;
  return Number(rows[0]?.count ?? 0);
}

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

describe("rate limit client address", { concurrency: 1 }, () => {
  let database: TestDatabase;
  const previousEnv = { ...process.env };

  before(async () => {
    database = await startTestDatabase();
    process.env.DATABASE_URL = database.url;
    process.env.CRM_SESSION_SECRET = "test-session-secret-with-32-characters";
    process.env.CRM_OWNER_EMAIL = "owner@example.com";
    process.env.CRM_OWNER_PASSWORD_HASH = await hashPassword("placeholder-password-1");
    process.env.RESEND_API_KEY = "placeholder";
    delete process.env.RESEND_FROM;
    delete process.env.AUDIT_WEBHOOK_URL;
    delete process.env.AUDIT_CONFIRMATION_EMAIL;
    delete process.env.CRM_RATE_PER_MINUTE;
    delete process.env.CRM_RATE_PER_HOUR;
    await resetCrmDatabaseForTests();
  });

  after(async () => {
    await resetCrmDatabaseForTests();
    await database.stop();
    process.env = previousEnv;
  });

  it("caps owner sign-in guesses from one attested client when X-Forwarded-For changes", async () => {
    const realClient = "203.0.113.80";
    const cap = tightestCap(loginRateWindows());
    const attempts = cap + cap;
    const beforeBuckets = await bucketCount(database);
    const statuses: number[] = [];

    for (let index = 0; index < attempts; index += 1) {
      const response = await login(
        attestedRequest("http://127.0.0.1/admin/api/login", realClient, `192.0.2.${index + 1}`, {
          headers: {
            accept: "application/json",
            "content-type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            email: "owner@example.com",
            password: "placeholder-wrong-guess",
          }).toString(),
        }),
      );
      statuses.push(response.status);
      assert.equal(response.headers.get("set-cookie"), null);
    }

    const checked = statuses.filter((status) => status === 401).length;
    const limited = statuses.filter((status) => status === 429).length;
    assert.equal(checked + limited, attempts);
    assert.ok(checked <= cap);
    assert.ok(limited >= attempts - cap);
    const growth = (await bucketCount(database)) - beforeBuckets;
    assert.ok(growth < attempts);
  });

  it("caps stored audit requests and owner email jobs from one attested client", async () => {
    const realClient = "203.0.113.81";
    const cap = tightestCap(auditRateWindows());
    const attempts = cap + cap;
    const marker = `audit-${randomUUID()}`;
    const beforeBuckets = await bucketCount(database);
    const statuses: number[] = [];

    for (let index = 0; index < attempts; index += 1) {
      const response = await submitAudit(
        attestedRequest("http://127.0.0.1/api/audit", realClient, `192.0.2.${index + 20}`, {
          headers: {
            "content-type": "application/json",
            "idempotency-key": randomUUID(),
          },
          body: JSON.stringify({
            name: "Ada Owner",
            email: `${marker}-${index}@example.com`,
            company: `Audit Co ${marker}`,
            industry: "Retail",
            size: "11-50",
            drains: "People retype orders from email into the sheet.",
            company_website: "",
          }),
        }),
      );
      statuses.push(response.status);
    }

    const saved = await database.crm.db.select().from(inquiries);
    const stored = saved.filter((row) => row.email.startsWith(`${marker}-`));
    const jobs = await database.crm.db.select().from(notificationJobs);
    const queued = jobs.filter((job) => stored.some((row) => row.id === job.inquiryId));
    const accepted = statuses.filter((status) => status === 200).length;
    const limited = statuses.filter((status) => status === 429).length;

    assert.equal(accepted + limited, attempts);
    assert.equal(stored.length, accepted);
    assert.ok(stored.length <= cap);
    assert.ok(limited >= attempts - cap);
    assert.equal(queued.length, stored.length);
    assert.ok(queued.every((job) => job.channel === "email"));
    const growth = (await bucketCount(database)) - beforeBuckets;
    assert.ok(growth < attempts);
  });

  it("caps honeypot audit rows from one attested client when X-Forwarded-For changes", async () => {
    const realClient = "203.0.113.82";
    const cap = tightestCap(auditRateWindows());
    const attempts = cap + cap;
    const marker = `spam-${randomUUID()}`;
    const beforeJobs = (await database.crm.db.select().from(notificationJobs)).length;
    const statuses: number[] = [];

    for (let index = 0; index < attempts; index += 1) {
      const response = await submitAudit(
        attestedRequest("http://127.0.0.1/api/audit", realClient, `192.0.2.${index + 40}`, {
          headers: {
            "content-type": "application/json",
            "idempotency-key": randomUUID(),
          },
          body: JSON.stringify({
            name: "Spam Bot",
            email: `${marker}-${index}@example.com`,
            company: `Spam Co ${marker}`,
            industry: "Retail",
            size: "11-50",
            drains: "People retype orders from email into the sheet.",
            company_website: "https://spam.example",
          }),
        }),
      );
      statuses.push(response.status);
    }

    const saved = await database.crm.db.select().from(inquiries);
    const stored = saved.filter((row) => row.email.startsWith(`${marker}-`));
    const accepted = statuses.filter((status) => status === 200).length;
    const limited = statuses.filter((status) => status === 429).length;
    const afterJobs = (await database.crm.db.select().from(notificationJobs)).length;

    assert.equal(accepted + limited, attempts);
    assert.equal(stored.length, accepted);
    assert.ok(stored.every((row) => row.possibleSpam));
    assert.ok(stored.length <= cap);
    assert.ok(limited >= attempts - cap);
    assert.equal(afterJobs, beforeJobs);
  });

  it("caps audit preview drafts from one attested client when X-Forwarded-For changes", async () => {
    resetPreviewRateLimit();
    const realClient = "203.0.113.83";
    const attempts = 8;
    let drafts = 0;
    const statuses: number[] = [];
    const fetchImpl: typeof fetch = async () => {
      drafts += 1;
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify({ workflows: cleanWorkflows }) } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };

    for (let index = 0; index < attempts; index += 1) {
      const response = await handleAuditPreview(
        attestedRequest("http://127.0.0.1/api/audit-preview", realClient, `192.0.2.${index + 60}`, {
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            industry: "Hospitality",
            drains: "We rewrite booking replies from scratch every day.",
            weekly_time: "The follow-up after a tasting.",
            company_website: "",
          }),
        }),
        { fetchImpl, env: { OPENAI_API_KEY: "placeholder" } },
      );
      statuses.push(response.status);
    }

    const limited = statuses.filter((status) => status === 429).length;
    assert.ok(drafts < attempts);
    assert.ok(limited >= 1);
    assert.equal(drafts + limited, attempts);
    resetPreviewRateLimit();
  });
});
