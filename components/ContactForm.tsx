"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AuditPreview } from "@/components/AuditPreview";
import { PickTimeLink } from "@/components/BookingPrompt";
import { companySizes, hearAboutOptions } from "@/content/audit";
import { cfoBrief } from "@/content/cfo-brief";
import { beforeYourCall } from "@/lib/deliver-audit";
import { site } from "@/content/site";
import { bookingUrl } from "@/lib/booking";
import { validateAudit, type AuditErrors, type AuditSubmission } from "@/lib/audit";

type FormState = {
  name: string;
  email: string;
  company: string;
  industry: string;
  size: string;
  drains: string;
  weeklyTime: string;
  phone: string;
  interest: string;
  referral: string;
  auditPreview: string;
  companyWebsite: string;
};

const emptyForm: FormState = {
  name: "",
  email: "",
  company: "",
  industry: "",
  size: "",
  drains: "",
  weeklyTime: "",
  phone: "",
  interest: "",
  referral: "",
  auditPreview: "",
  companyWebsite: "",
};

function mailtoHref(value: AuditSubmission) {
  const sizeLabel =
    companySizes.find((option) => option.value === value.size)?.label ?? value.size;
  const lines = [`Name: ${value.name}`, `Email: ${value.email}`, `Company: ${value.company}`];
  if (value.industry) lines.push(`Industry: ${value.industry}`);
  if (value.size) lines.push(`Company size: ${sizeLabel}`);
  if (value.phone) lines.push(`Best phone number: ${value.phone}`);
  if (value.interest) lines.push(`What are you interested in?: ${value.interest}`);
  if (value.referral) lines.push(`How did you hear about us?: ${value.referral}`);
  lines.push("", "The work that costs the most time or money:", value.drains);
  if (value.weeklyTime) lines.push("", "What eats the most time each week:", value.weeklyTime);
  if (value.auditPreview) lines.push("", "Example AI preview:", value.auditPreview);
  const subject = encodeURIComponent("AI savings audit");
  const body = encodeURIComponent(lines.join("\n"));
  return `mailto:${site.email}?subject=${subject}&body=${body}`;
}

export function ContactForm({
  initialIndustry = "",
  initialWeeklyTime = "",
  initialInterest = "",
}: {
  initialIndustry?: string;
  initialWeeklyTime?: string;
  initialInterest?: string;
}) {
  const baseId = useId();
  const [form, setForm] = useState<FormState>({
    ...emptyForm,
    industry: initialIndustry,
    drains: initialWeeklyTime,
    interest: initialInterest,
  });
  const [errors, setErrors] = useState<AuditErrors>({});
  const [pending, setPending] = useState(false);
  const [previewEnabled, setPreviewEnabled] = useState(false);
  const [optionalOpen, setOptionalOpen] = useState(
    Boolean(initialIndustry || initialInterest),
  );
  const [result, setResult] = useState<{ submission: AuditSubmission; received: boolean } | null>(
    null,
  );
  const idempotencyKey = useRef<string | null>(null);
  const optionalPanelId = `${baseId}-optional`;

  function fieldId(name: string) {
    return `${baseId}-${name}`;
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/audit-preview", { headers: { Accept: "application/json" } })
      .then((response) => response.json())
      .then((payload: { enabled?: boolean }) => {
        if (!cancelled && payload.enabled === true) setPreviewEnabled(true);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  function update(name: keyof FormState, value: string) {
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === "industry" || name === "drains" || name === "weeklyTime" ? { auditPreview: "" } : null),
    }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);

    const local = validateAudit(form);
    if (!local.ok) {
      setErrors(local.errors);
      if (
        local.errors.industry ||
        local.errors.size ||
        local.errors.phone ||
        local.errors.interest ||
        local.errors.referral
      ) {
        setOptionalOpen(true);
      }
      return;
    }

    if (!idempotencyKey.current) idempotencyKey.current = crypto.randomUUID();
    setPending(true);
    setErrors({});
    const pageUrl = new URL(window.location.href);
    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey.current,
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          company: form.company,
          industry: form.industry,
          size: form.size,
          drains: form.drains,
          weekly_time: form.weeklyTime,
          phone: form.phone,
          interest: form.interest,
          referral: form.referral,
          audit_preview: form.auditPreview,
          company_website: form.companyWebsite,
          page_url: window.location.href,
          referrer: document.referrer,
          utm_source: pageUrl.searchParams.get("utm_source"),
          utm_medium: pageUrl.searchParams.get("utm_medium"),
          utm_campaign: pageUrl.searchParams.get("utm_campaign"),
          utm_term: pageUrl.searchParams.get("utm_term"),
          utm_content: pageUrl.searchParams.get("utm_content"),
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        received?: boolean;
        errors?: AuditErrors;
      };
      if (response.status === 409) {
        idempotencyKey.current = null;
      }
      if (!response.ok || !payload.ok || payload.received !== true) {
        setErrors(
          payload.errors ?? {
            form: "We could not save your request. Please try again.",
          },
        );
        if (payload.received === false && payload.ok) {
          setResult({ submission: local.value, received: false });
          setErrors({});
        }
        return;
      }
      setResult({ submission: local.value, received: true });
    } catch {
      setErrors({
        form: "We could not save your request. Please try again.",
      });
    } finally {
      setPending(false);
    }
  }

  const scheduleUrl = bookingUrl();

  if (result) {
    return (
      <div role="status" className="sheet border border-line bg-ivory p-6 text-ink sm:p-8">
        <h2 className="font-serif text-3xl tracking-tight text-ink">
          {result.received ? "Your request has been received." : "Send this request yourself."}
        </h2>
        {result.received ? (
          <>
            <p className="mt-4 text-base leading-relaxed text-quiet-ink">
              We will follow up at the address you entered.
            </p>
          </>
        ) : (
          <>
            <p className="mt-4 text-base leading-relaxed text-quiet-ink">
              This note has not been saved. Email it to{" "}
              <a
                className="font-semibold text-oxblood-ink underline underline-offset-4"
                href={`mailto:${site.email}`}
              >
                {site.email}
              </a>
              . You can also start another request with the audit form
              {scheduleUrl ? (
                <>
                  , or{" "}
                  <a
                    className="font-semibold text-oxblood-ink underline underline-offset-4"
                    href={scheduleUrl}
                  >
                    book a time
                  </a>
                </>
              ) : null}
              .
            </p>
            <p className="mt-6">
              <a
                className="inline-flex min-h-11 items-center justify-center bg-void px-5 text-sm font-semibold text-ivory hover:bg-raise"
                href={mailtoHref(result.submission)}
              >
                Email this audit request
              </a>
            </p>
          </>
        )}
        <button
          type="button"
          className="mt-4 text-sm font-semibold text-oxblood-ink underline underline-offset-4"
          onClick={() => {
            idempotencyKey.current = null;
            setResult(null);
            setForm(emptyForm);
            setOptionalOpen(false);
          }}
        >
          Start another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label="AI savings audit request" className="sheet border border-line bg-ivory p-6 text-ink sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <p className="text-sm text-quiet-ink">
          Name, email, company, and the work that costs the most are required.
        </p>
        <PickTimeLink />
      </div>
      {errors.form ? (
        <div role="alert" className="mt-4 border border-oxblood-ink bg-ivory-deep px-3 py-2 text-sm text-ink">
          <p>{errors.form}</p>
          <p className="mt-2">
            You can also email{" "}
            <a className="font-semibold underline" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            .
          </p>
        </div>
      ) : null}

      <div className="mt-6 grid gap-5">
        <Field
          id={fieldId("name")}
          label="Name"
          error={errors.name}
          autoComplete="name"
          value={form.name}
          onChange={(value) => update("name", value)}
        />
        <Field
          id={fieldId("email")}
          label="Email"
          type="email"
          error={errors.email}
          autoComplete="email"
          value={form.email}
          onChange={(value) => update("email", value)}
        />
        <Field
          id={fieldId("company")}
          label="Company"
          error={errors.company}
          autoComplete="organization"
          value={form.company}
          onChange={(value) => update("company", value)}
        />
        <div>
          <label htmlFor={fieldId("drains")} className="text-sm font-semibold text-ink">
            The work that costs the most time or money
          </label>
          <textarea
            id={fieldId("drains")}
            name="drains"
            required
            rows={6}
            maxLength={4000}
            value={form.drains}
            onChange={(event) => update("drains", event.target.value)}
            aria-invalid={errors.drains ? true : undefined}
            aria-describedby={errors.drains ? `${fieldId("drains")}-error` : undefined}
            placeholder="e.g. booking replies we write from scratch every day"
            className="mt-2 w-full border border-line bg-ivory-deep px-3 py-3 text-base leading-relaxed text-ink"
          />
          {errors.drains ? (
            <p id={`${fieldId("drains")}-error`} className="mt-2 text-sm text-oxblood-ink">
              {errors.drains}
            </p>
          ) : null}
        </div>
        <div>
          <button
            type="button"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-oxblood-ink underline underline-offset-4"
            aria-expanded={optionalOpen}
            aria-controls={optionalPanelId}
            onClick={() => setOptionalOpen((open) => !open)}
          >
            {optionalOpen ? "Hide optional details" : "Add optional details"}
          </button>
          <div id={optionalPanelId} hidden={!optionalOpen} className="mt-5 grid gap-5">
            <Field
              id={fieldId("industry")}
              label="Industry"
              optional
              error={errors.industry}
              value={form.industry}
              onChange={(value) => update("industry", value)}
              placeholder="Manufacturing, hospitality, professional services"
            />
            <div>
              <label htmlFor={fieldId("size")} className="text-sm font-semibold text-ink">
                Company size <span className="font-normal text-quiet-ink">(optional)</span>
              </label>
              <select
                id={fieldId("size")}
                name="size"
                value={form.size}
                onChange={(event) => update("size", event.target.value)}
                aria-invalid={errors.size ? true : undefined}
                aria-describedby={errors.size ? `${fieldId("size")}-error` : undefined}
                className="mt-2 min-h-11 w-full border border-line bg-ivory-deep px-3 text-base text-ink"
              >
                <option value="">Select a range</option>
                {companySizes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.size ? (
                <p id={`${fieldId("size")}-error`} className="mt-2 text-sm text-oxblood-ink">
                  {errors.size}
                </p>
              ) : null}
            </div>
            <Field
              id={fieldId("phone")}
              label="Best phone number"
              value={form.phone}
              onChange={(value) => update("phone", value)}
              error={errors.phone}
              type="tel"
              autoComplete="tel"
              optional
            />
            <Field
              id={fieldId("interest")}
              label="What are you interested in?"
              value={form.interest}
              onChange={(value) => update("interest", value)}
              error={errors.interest}
              optional
            />
            <div>
              <label htmlFor={fieldId("referral")} className="text-sm font-semibold text-ink">
                How did you hear about us?{" "}
                <span className="font-normal text-quiet-ink">(optional)</span>
              </label>
              <select
                id={fieldId("referral")}
                name="referral"
                value={form.referral}
                onChange={(event) => update("referral", event.target.value)}
                className="mt-2 min-h-11 w-full border border-line bg-ivory-deep px-3 text-base text-ink"
              >
                <option value="">Select if you want</option>
                {hearAboutOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <AuditPreview
          enabled={previewEnabled}
          industry={form.industry}
          drains={form.drains}
          weeklyTime={form.weeklyTime}
          companyWebsite={form.companyWebsite}
          onText={(text, key) =>
            setForm((current) =>
              `${current.industry}\n${current.drains}\n${current.weeklyTime}` === key
                ? { ...current, auditPreview: text }
                : current,
            )
          }
        />
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor={fieldId("website")}>
          Company website
          <input
            id={fieldId("website")}
            name="company_website"
            tabIndex={-1}
            autoComplete="off"
            value={form.companyWebsite}
            onChange={(event) => update("companyWebsite", event.target.value)}
          />
        </label>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-quiet-ink">Free. No obligation.</p>
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="mt-4 inline-flex min-h-11 items-center justify-center bg-void px-5 text-sm font-semibold text-ivory hover:bg-raise disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "Saving" : "Request a free AI audit"}
      </button>
      <p className="mt-4 text-sm leading-relaxed text-quiet-ink">We reply within one business day.</p>
      <p className="mt-3 text-sm leading-relaxed text-quiet-ink">{beforeYourCall}</p>
      <p className="mt-3 text-sm leading-relaxed text-quiet-ink">
        <Link href={cfoBrief.path} className="font-semibold text-oxblood-ink underline underline-offset-4">
          Sending this to your CFO? Read the one-page brief.
        </Link>{" "}
        <Link href={cfoBrief.pdfPath} className="font-semibold text-oxblood-ink underline underline-offset-4">
          Download the CFO brief (PDF)
        </Link>
      </p>
      <p className="mt-3 text-sm leading-relaxed text-quiet-ink">
        We save your request and email you a confirmation. You can also email {site.email}.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-quiet-ink">
        We store this request so we can reply, and we do not sell it.{" "}
        <Link href="/privacy" className="font-semibold text-oxblood-ink underline underline-offset-4">
          Privacy
        </Link>
      </p>
      <p className="mt-3 text-sm leading-relaxed text-quiet-ink">
        An NDA is available on request. Email {site.email} and ask for one before the conversation
        if you want it in place first.{" "}
        <Link href="/security" className="font-semibold text-oxblood-ink underline underline-offset-4">
          Security
        </Link>
      </p>
    </form>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  placeholder,
  optional = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  optional?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
        {optional ? <span className="font-normal text-quiet-ink"> (optional)</span> : null}
      </label>
      <input
        id={id}
        name={label.toLowerCase()}
        type={type}
        value={value}
        autoComplete={autoComplete}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-2 min-h-11 w-full border border-line bg-ivory-deep px-3 text-base text-ink"
      />
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-oxblood-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}
