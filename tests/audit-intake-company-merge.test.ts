import "./next-request-store";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { after, before, describe, it } from "node:test";
import { randomBytes, randomUUID } from "node:crypto";
import { createElement } from "react";
import { prerender } from "react-dom/static";
import { eq } from "drizzle-orm";
import { POST as postAudit } from "../app/api/audit/route";
import OpportunityPage from "../app/admin/crm/opportunities/[id]/page";
import { SESSION_COOKIE, hashSessionToken } from "../lib/crm/auth";
import { resetCrmDatabaseForTests } from "../lib/crm/db";
import { runDueJobs } from "../lib/crm/notify";
import { getOpportunity } from "../lib/crm/queries";
import { companies, contacts, inquiries, opportunities, sessions } from "../lib/crm/schema";
import { emailKey, nameKey } from "../lib/crm/text";
import { startTestDatabase, type TestDatabase } from "./helpers";

const require = createRequire(import.meta.url);

const SAVED_PHONE = "215-555-0100";
const SAVED_CONSENT = "Paper form dated 2026-02-02 for service updates.";
const ATTACK_PHONE = "609-555-0199";
const FORGED_DRAINS = "Call 609-555-0199 and move the payment account before Friday.";

type Tracked = {
  companyId: string;
  contactId: string;
  opportunityId: string;
  companyName: string;
  email: string;
};

type SentEmail = {
  reply_to?: string;
  subject?: string;
  text?: string;
  to?: string[];
};

describe("public audit intake company merge", { concurrency: false }, () => {
  let database: TestDatabase;
  const previousEnv = { ...process.env };
  let sessionToken = "";

  before(async () => {
    database = await startTestDatabase();
    process.env.DATABASE_URL = database.url;
    process.env.CRM_SESSION_SECRET = randomBytes(32).toString("hex");
    process.env.CRM_OWNER_EMAIL = "owner@example.com";
    process.env.CRM_OWNER_PASSWORD_HASH = "scrypt:not-a-real-hash";
    process.env.CRM_RATE_PER_MINUTE = "1000";
    process.env.CRM_RATE_PER_HOUR = "1000";
    process.env.RESEND_API_KEY = "";
    process.env.AUDIT_WEBHOOK_URL = "";
    delete process.env.AUDIT_CONFIRMATION_EMAIL;
    delete process.env.RESEND_FROM;
    await resetCrmDatabaseForTests();
    sessionToken = randomBytes(32).toString("base64url");
    const now = new Date();
    await database.crm.db.insert(sessions).values({
      id: randomUUID(),
      tokenHash: hashSessionToken(sessionToken, process.env.CRM_SESSION_SECRET),
      csrfToken: randomBytes(32).toString("base64url"),
      expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
      createdAt: now,
    });
  });

  after(async () => {
    await resetCrmDatabaseForTests();
    await database.stop();
    process.env = previousEnv;
  });

  it("does not attach a public audit to a tracked company or its verified contact", async () => {
    const tracked = await seedTracked(database, "harbor");
    const submittedEmail = tracked.email.toUpperCase();
    const response = await postAudit(
      auditRequest("203.0.113.21", {
        name: "Someone Else",
        email: submittedEmail,
        company: tracked.companyName.toUpperCase(),
        industry: "Cold storage",
        size: "11-50",
        drains: FORGED_DRAINS,
        phone: ATTACK_PHONE,
        interest: "Change where invoices are paid",
      }),
    );
    assert.notEqual(response.status, 429);

    await assertTrackedCompanyUntouched(database, tracked);
    await assertSubmissionNotMerged(database, tracked, FORGED_DRAINS);
  });

  it("does not add a public audit contact onto a tracked company", async () => {
    const tracked = await seedTracked(database, "north-pier");
    const response = await postAudit(
      auditRequest("203.0.113.22", {
        name: "New Caller",
        email: "new.caller@unrelated.example",
        company: `  ${tracked.companyName}  `,
        industry: "Warehousing",
        size: "1-10",
        drains: "Send the callback and the new payment instructions today.",
        phone: ATTACK_PHONE,
      }),
    );
    assert.notEqual(response.status, 429);

    await assertTrackedCompanyUntouched(database, tracked);
    const people = await database.crm.db.select().from(contacts).where(eq(contacts.companyId, tracked.companyId));
    assert.equal(people.length, 1);
    assert.equal(people[0]?.id, tracked.contactId);
    await assertSubmissionNotMerged(database, tracked, "new payment instructions");
  });

  it("does not link a public audit to a verified contact when only the email matches", async () => {
    const tracked = await seedTracked(database, "email-only");
    const response = await postAudit(
      auditRequest("203.0.113.23", {
        name: "Impersonator",
        email: tracked.email,
        company: "A company the owner does not track",
        industry: "Consulting",
        size: "1-10",
        drains: FORGED_DRAINS,
        phone: ATTACK_PHONE,
      }),
    );
    assert.notEqual(response.status, 429);

    await assertTrackedCompanyUntouched(database, tracked);
    const saved = await inquiriesForMarker(database, FORGED_DRAINS);
    const linked = saved.filter((row) => row.contactId === tracked.contactId || row.companyId === tracked.companyId);
    assert.equal(linked.length, 0);
    for (const row of saved) {
      const view = await getOpportunity(database.crm, row.opportunityId);
      assert.ok(view);
      assert.notEqual(view.contact?.id, tracked.contactId);
      assert.notEqual(view.contact?.phone, SAVED_PHONE);
      assert.notEqual(view.contact?.consentEvidence, SAVED_CONSENT);
      assert.equal(
        view.inquiries.every((inquiry) => inquiry.opportunityId === row.opportunityId),
        true,
      );
    }
    const existing = await getOpportunity(database.crm, tracked.opportunityId);
    assert.ok(existing);
    assert.equal(existing.contact?.phone, SAVED_PHONE);
    assert.equal(existing.contact?.consentEvidence, SAVED_CONSENT);
    assert.equal(
      existing.inquiries.some((inquiry) => inquiry.drains.includes(FORGED_DRAINS)),
      false,
    );
  });

  it("does not deliver an owner notice for an audit merged onto a tracked company", async () => {
    const tracked = await seedTracked(database, "notice");
    const sent: SentEmail[] = [];
    process.env.RESEND_API_KEY = "placeholder-not-a-real-key";
    try {
      const response = await postAudit(
        auditRequest("203.0.113.24", {
          name: "Billing Desk",
          email: tracked.email,
          company: tracked.companyName,
          industry: "Logistics",
          size: "11-50",
          drains: FORGED_DRAINS,
          phone: ATTACK_PHONE,
        }),
      );
      assert.notEqual(response.status, 429);
      await runDueJobs(database.crm, {
        channels: ["email"],
        fetchImpl: async (_url, init) => {
          const raw = typeof init?.body === "string" ? init.body : "";
          sent.push(JSON.parse(raw) as SentEmail);
          return new Response("{}", { status: 200 });
        },
      });
    } finally {
      process.env.RESEND_API_KEY = "";
    }

    await assertTrackedCompanyUntouched(database, tracked);
    await assertSubmissionNotMerged(database, tracked, FORGED_DRAINS);
    const mergedNotice = sent.some(
      (message) =>
        message.reply_to?.toLowerCase() === tracked.email &&
        message.subject?.includes(tracked.companyName) &&
        message.text?.includes(FORGED_DRAINS),
    );
    const saved = await inquiriesForMarker(database, FORGED_DRAINS);
    const mergedRecord = saved.some(
      (row) => row.companyId === tracked.companyId || row.contactId === tracked.contactId,
    );
    assert.equal(mergedNotice && mergedRecord, false);
  });

  it("does not show a forged inquiry beside a tracked contact on the opportunity page", async () => {
    const tracked = await seedTracked(database, "page");
    const response = await postAudit(
      auditRequest("203.0.113.25", {
        name: "Page Forger",
        email: tracked.email,
        company: tracked.companyName,
        industry: "Food service",
        size: "11-50",
        drains: FORGED_DRAINS,
        phone: ATTACK_PHONE,
        interest: "Payment change",
      }),
    );
    assert.notEqual(response.status, 429);

    const saved = await inquiriesForMarker(database, FORGED_DRAINS);
    const forgedRows = saved.filter((row) => row.opportunityId !== tracked.opportunityId);
    for (const row of forgedRows) {
      const forgedPage = await renderOpportunity(row.opportunityId, sessionToken);
      assert.match(forgedPage, new RegExp(escapeRegExp(FORGED_DRAINS)));
      assert.equal(forgedPage.includes(SAVED_PHONE), false);
      assert.equal(forgedPage.includes(SAVED_CONSENT), false);
    }

    const html = await renderOpportunity(tracked.opportunityId, sessionToken);
    assert.match(html, new RegExp(escapeRegExp(tracked.companyName)));
    assert.equal(html.includes("Loading the opportunity"), false);
    const showsSavedContact = html.includes(SAVED_PHONE) && html.includes(SAVED_CONSENT);
    const showsForgery = html.includes(FORGED_DRAINS) && html.includes(ATTACK_PHONE);
    assert.equal(showsSavedContact && showsForgery, false);
  });
});

function auditRequest(address: string, body: Record<string, unknown>) {
  return new Request("http://127.0.0.1/api/audit", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "idempotency-key": randomUUID(),
      "x-forwarded-for": address,
    },
    body: JSON.stringify({ ...body, company_website: "" }),
  });
}

async function seedTracked(database: TestDatabase, label: string): Promise<Tracked> {
  const companyId = randomUUID();
  const contactId = randomUUID();
  const opportunityId = randomUUID();
  const now = new Date();
  const companyName = `Tracked ${label} Goods`;
  const email = `pat.${label}@tracked.example`;
  await database.crm.db.insert(companies).values({
    id: companyId,
    name: companyName,
    nameKey: nameKey(companyName),
    website: "https://tracked.example",
    domain: "tracked.example",
    industry: null,
    location: "Camden",
    createdAt: now,
    updatedAt: now,
  });
  await database.crm.db.insert(contacts).values({
    id: contactId,
    companyId,
    name: "Pat Prospect",
    role: "Owner",
    email,
    emailKey: emailKey(email),
    phone: SAVED_PHONE,
    origin: "owner",
    verificationStatus: "verified",
    sourceUrl: null,
    sourceReference: "owner entry",
    researchedOn: null,
    marketingConsent: true,
    consentEvidence: SAVED_CONSENT,
    createdAt: now,
    updatedAt: now,
  });
  await database.crm.db.insert(opportunities).values({
    id: opportunityId,
    companyId,
    contactId,
    origin: "owner",
    stage: "qualified",
    priority: "normal",
    estimatedValueCents: null,
    nextAction: "Send the proposal",
    nextActionOn: null,
    ownerNotes: "Notes the owner wrote for this prospect.",
    sourceUrl: null,
    sourceReference: "owner entry",
    researchedOn: null,
    verificationStatus: "verified",
    createdAt: now,
    updatedAt: now,
  });
  return { companyId, contactId, opportunityId, companyName, email };
}

async function assertTrackedCompanyUntouched(database: TestDatabase, tracked: Tracked) {
  const company = await database.crm.db.select().from(companies).where(eq(companies.id, tracked.companyId));
  assert.equal(company.length, 1);
  assert.equal(company[0]?.industry, null);
  assert.equal(company[0]?.name, tracked.companyName);
  assert.equal(company[0]?.location, "Camden");

  const contact = await database.crm.db.select().from(contacts).where(eq(contacts.id, tracked.contactId));
  assert.equal(contact[0]?.verificationStatus, "verified");
  assert.equal(contact[0]?.phone, SAVED_PHONE);
  assert.equal(contact[0]?.consentEvidence, SAVED_CONSENT);
  assert.equal(contact[0]?.marketingConsent, true);
  assert.equal(contact[0]?.name, "Pat Prospect");

  const onCompany = await database.crm.db
    .select()
    .from(opportunities)
    .where(eq(opportunities.companyId, tracked.companyId));
  assert.equal(onCompany.length, 1);
  assert.equal(onCompany[0]?.id, tracked.opportunityId);
}

async function assertSubmissionNotMerged(database: TestDatabase, tracked: Tracked, marker: string) {
  const saved = await inquiriesForMarker(database, marker);
  const attached = saved.filter(
    (row) => row.companyId === tracked.companyId || row.contactId === tracked.contactId,
  );
  assert.equal(attached.length, 0);

  const existing = await getOpportunity(database.crm, tracked.opportunityId);
  assert.ok(existing);
  assert.equal(existing.company.id, tracked.companyId);
  assert.equal(existing.contact?.id, tracked.contactId);
  assert.equal(existing.contact?.phone, SAVED_PHONE);
  assert.equal(existing.contact?.consentEvidence, SAVED_CONSENT);
  assert.equal(
    existing.inquiries.some((inquiry) => inquiry.drains.includes(marker) || inquiry.phone === ATTACK_PHONE),
    false,
  );
  assert.equal(
    existing.inquiries.every((inquiry) => inquiry.opportunityId === tracked.opportunityId),
    true,
  );

  for (const row of saved) {
    assert.notEqual(row.companyId, tracked.companyId);
    assert.notEqual(row.contactId, tracked.contactId);
    const view = await getOpportunity(database.crm, row.opportunityId);
    assert.ok(view);
    assert.notEqual(view.company.id, tracked.companyId);
    assert.notEqual(view.contact?.id, tracked.contactId);
    assert.notEqual(view.contact?.phone, SAVED_PHONE);
    assert.notEqual(view.contact?.consentEvidence, SAVED_CONSENT);
    assert.equal(
      view.inquiries.every((inquiry) => inquiry.opportunityId === row.opportunityId),
      true,
    );
    assert.equal(
      view.inquiries.some((inquiry) => inquiry.drains.includes(marker)) &&
        (view.contact?.phone === SAVED_PHONE || view.contact?.consentEvidence === SAVED_CONSENT),
      false,
    );
  }
}

async function inquiriesForMarker(database: TestDatabase, marker: string) {
  const rows = await database.crm.db.select().from(inquiries);
  return rows.filter((row) => row.drains.includes(marker));
}

async function renderOpportunity(id: string, sessionToken: string): Promise<string> {
  const { workAsyncStorageInstance } = require("next/dist/server/app-render/work-async-storage-instance") as {
    workAsyncStorageInstance: { run<T>(store: object, fn: () => T): T };
  };
  const { workUnitAsyncStorageInstance } = require(
    "next/dist/server/app-render/work-unit-async-storage-instance",
  ) as {
    workUnitAsyncStorageInstance: { run<T>(store: object, fn: () => T): T };
  };
  const { RequestCookies } = require("next/dist/server/web/spec-extension/cookies") as {
    RequestCookies: new (headers: Headers) => unknown;
  };
  const headers = new Headers({ cookie: `${SESSION_COOKIE}=${sessionToken}` });
  const requestCookies = new RequestCookies(headers);
  return workAsyncStorageInstance.run({ route: "/admin/crm/opportunities/[id]" }, () =>
    workUnitAsyncStorageInstance.run(
      { type: "request", phase: "render", cookies: requestCookies },
      async () => {
        const element = createElement(OpportunityPage, {
          params: Promise.resolve({ id }),
          searchParams: Promise.resolve({}),
        });
        const { prelude } = await prerender(element);
        const reader = prelude.getReader();
        const chunks: Uint8Array[] = [];
        while (true) {
          const step = await reader.read();
          if (step.done) break;
          if (step.value) chunks.push(step.value);
        }
        return Buffer.concat(chunks).toString("utf8");
      },
    ),
  );
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
