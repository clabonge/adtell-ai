import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { POST as createContact } from "../app/admin/api/contacts/route";
import { POST as confirmImportRoute } from "../app/admin/api/import/confirm/route";
import { POST as previewImportRoute } from "../app/admin/api/import/preview/route";
import { POST as logout } from "../app/admin/api/logout/route";
import { POST as retryNotification } from "../app/admin/api/notifications/[id]/retry/route";
import { POST as updateOpportunity } from "../app/admin/api/opportunities/[id]/route";
import { SESSION_COOKIE } from "../lib/crm/auth";
import { resetCrmDatabaseForTests } from "../lib/crm/db";
import { startTestDatabase, type TestDatabase } from "./helpers";

const FIELD_BYTES = 2 * 1024 * 1024;
const BOUNDARY = "----adtell-crm-body";
const RECORD_ID = "00000000-0000-4000-8000-000000000001";

type Invoke = (request: Request) => Promise<Response>;

const actions: { name: string; url: string; invoke: Invoke; file: boolean; cookie: boolean }[] = [
  {
    name: "contact creation",
    url: "https://adtell.ai/admin/api/contacts",
    invoke: (request) => createContact(request),
    file: false,
    cookie: false,
  },
  {
    name: "import preview",
    url: "https://adtell.ai/admin/api/import/preview",
    invoke: (request) => previewImportRoute(request),
    file: true,
    cookie: false,
  },
  {
    name: "import confirm",
    url: "https://adtell.ai/admin/api/import/confirm",
    invoke: (request) => confirmImportRoute(request),
    file: false,
    cookie: false,
  },
  {
    name: "opportunity update",
    url: `https://adtell.ai/admin/api/opportunities/${RECORD_ID}`,
    invoke: (request) => updateOpportunity(request, { params: Promise.resolve({ id: RECORD_ID }) }),
    file: false,
    cookie: false,
  },
  {
    name: "notification retry",
    url: `https://adtell.ai/admin/api/notifications/${RECORD_ID}/retry`,
    invoke: (request) => retryNotification(request, { params: Promise.resolve({ id: RECORD_ID }) }),
    file: false,
    cookie: false,
  },
  {
    name: "logout",
    url: "https://adtell.ai/admin/api/logout",
    invoke: (request) => logout(request),
    file: false,
    cookie: true,
  },
];

function oversizedForm(url: string, options: { contentLength: boolean; file: boolean; cookie: boolean }) {
  const headers = options.file
    ? `Content-Disposition: form-data; name="file"; filename="contacts.csv"\r\nContent-Type: text/csv\r\n\r\n`
    : `Content-Disposition: form-data; name="notes"\r\n\r\n`;
  const prefix = Buffer.from(`--${BOUNDARY}\r\n${headers}`);
  const suffix = Buffer.from(`\r\n--${BOUNDARY}--\r\n`);
  const total = prefix.length + FIELD_BYTES + suffix.length;
  let sent = 0;
  let phase: "prefix" | "body" | "suffix" = "prefix";
  let bodySent = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (phase === "prefix") {
        controller.enqueue(prefix);
        sent += prefix.length;
        phase = "body";
        return;
      }
      if (phase === "body") {
        const size = Math.min(64 * 1024, FIELD_BYTES - bodySent);
        controller.enqueue(new Uint8Array(size));
        bodySent += size;
        sent += size;
        if (bodySent >= FIELD_BYTES) phase = "suffix";
        return;
      }
      controller.enqueue(suffix);
      sent += suffix.length;
      controller.close();
    },
  });
  const requestHeaders: Record<string, string> = {
    "content-type": `multipart/form-data; boundary=${BOUNDARY}`,
    origin: "https://adtell.ai",
    host: "adtell.ai",
  };
  if (options.contentLength) requestHeaders["content-length"] = String(total);
  if (options.cookie) requestHeaders.cookie = `${SESSION_COOKIE}=not-a-session`;
  const request = new Request(url, {
    method: "POST",
    headers: requestHeaders,
    body: stream,
    duplex: "half",
  } as RequestInit & { duplex: "half" });
  return { request, total, read: () => sent };
}

function refused(response: Response) {
  if (response.status >= 400) return true;
  const location = response.headers.get("location") ?? "";
  return response.status === 303 && location.includes("/admin/crm/login");
}

async function assertBodyStaysBounded(
  action: (typeof actions)[number],
  contentLength: boolean,
) {
  const upload = oversizedForm(action.url, {
    contentLength,
    file: action.file,
    cookie: action.cookie,
  });
  let response: Response | undefined;
  let thrown = false;
  try {
    response = await action.invoke(upload.request);
  } catch {
    thrown = true;
  }
  if (response) await response.arrayBuffer().catch(() => undefined);
  assert.ok(
    upload.read() < upload.total,
    `${action.name} retained ${upload.read()} of ${upload.total} bytes from an unauthenticated upload`,
  );
  if (response) {
    assert.ok(refused(response), `${action.name} completed the upload with status ${response.status}`);
  } else {
    assert.equal(thrown, true);
  }
}

describe("crm form body limits", () => {
  let database: TestDatabase;
  const previousEnv = { ...process.env };

  before(async () => {
    database = await startTestDatabase();
    process.env.DATABASE_URL = database.url;
    process.env.CRM_SESSION_SECRET = "test-session-secret-with-32-characters";
    process.env.CRM_OWNER_EMAIL = "owner@example.com";
    process.env.CRM_OWNER_PASSWORD_HASH = "scrypt:placeholder";
    await resetCrmDatabaseForTests();
  });

  after(async () => {
    await resetCrmDatabaseForTests();
    await database.stop();
    process.env = previousEnv;
  });

  for (const action of actions) {
    it(`refuses a chunked ${action.name} upload without retaining the body`, async () => {
      await assertBodyStaysBounded(action, false);
    });

    it(`refuses a declared-size ${action.name} upload without retaining the body`, async () => {
      await assertBodyStaysBounded(action, true);
    });
  }
});
