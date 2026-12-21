import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  crmAuthConfig,
  csrfMatches,
  findSession,
  readCookie,
  sameOrigin,
  SESSION_COOKIE,
  type SessionRecord,
} from "@/lib/crm/auth";
import { CrmUnavailableError, getCrmDatabase, type CrmDb } from "@/lib/crm/db";
import { logSafe } from "@/lib/crm/text";

export function privateJson(body: unknown, status = 200, cookies: string[] = []): NextResponse {
  const response = NextResponse.json(body, { status });
  applyPrivateHeaders(response);
  for (const cookie of cookies) response.headers.append("Set-Cookie", cookie);
  return response;
}

export function privateRedirect(url: URL, cookies: string[] = []): NextResponse {
  const response = NextResponse.redirect(url, 303);
  applyPrivateHeaders(response);
  for (const cookie of cookies) response.headers.append("Set-Cookie", cookie);
  return response;
}

function applyPrivateHeaders(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Content-Type-Options", "nosniff");
}

export type Authorized =
  | { ok: true; db: CrmDb; session: SessionRecord; token: string }
  | { ok: false; response: NextResponse };

export const FORM_BODY_LIMIT = 256 * 1024;

export type AuthorizedForm =
  | { ok: true; db: CrmDb; session: SessionRecord; token: string; form: FormData }
  | { ok: false; response: NextResponse };

export async function authorizeMutation(request: Request, maxBytes = FORM_BODY_LIMIT): Promise<AuthorizedForm> {
  const access = await authorizeRequest(request);
  if (!access.ok) return access;
  if (!sameOrigin(request)) return { ok: false, response: rejected() };
  const read = await readLimitedForm(request, maxBytes);
  if (!read.ok) return read;
  if (!csrfMatches(formValue(read.form, "csrf"), access.session.csrfToken)) {
    return { ok: false, response: rejected() };
  }
  return { ...access, form: read.form };
}

function rejected(): NextResponse {
  return privateJson({ ok: false, error: "The request was rejected." }, 403);
}

export async function readLimitedForm(
  request: Request,
  maxBytes = FORM_BODY_LIMIT,
): Promise<{ ok: true; form: FormData } | { ok: false; response: NextResponse }> {
  const tooLarge = { ok: false as const, response: privateJson({ ok: false, error: "The form is too large." }, 413) };
  const unreadable = { ok: false as const, response: privateJson({ ok: false, error: "The form could not be read." }, 400) };
  const declared = request.headers.get("content-length");
  if (declared !== null && !(Number(declared) <= maxBytes)) {
    request.body?.cancel().catch(() => undefined);
    return tooLarge;
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  if (reader) {
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) {
          reader.cancel().catch(() => undefined);
          return tooLarge;
        }
        chunks.push(value);
      }
    } catch {
      return unreadable;
    }
  }
  try {
    const parsed = new Response(Buffer.concat(chunks), {
      headers: { "content-type": request.headers.get("content-type") ?? "" },
    });
    return { ok: true, form: await parsed.formData() };
  } catch {
    return unreadable;
  }
}

export async function authorizeRequest(request: Request): Promise<Authorized> {
  const config = crmAuthConfig();
  if (!config) {
    return {
      ok: false,
      response: privateJson({ ok: false, error: "The private CRM is not configured." }, 503),
    };
  }
  const token = readCookie(request.headers.get("cookie"), SESSION_COOKIE);
  if (!token) return { ok: false, response: privateJson({ ok: false, error: "Sign in required." }, 401) };
  try {
    const db = getCrmDatabase();
    const session = await findSession(db, token, config.sessionSecret);
    if (!session) {
      return {
        ok: false,
        response: privateJson({ ok: false, error: "Sign in required." }, 401, [clearSessionCookie()]),
      };
    }
    return { ok: true, db, session, token };
  } catch (err) {
    if (!(err instanceof CrmUnavailableError)) logSafe("crm auth", err);
    return {
      ok: false,
      response: privateJson({ ok: false, error: "The CRM database is unavailable." }, 503),
    };
  }
}

export function formValue(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}
