import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import sitemap from "../app/sitemap";
import { sampleAudit } from "../content/sample-audit";
import { site } from "../content/site";
import { sampleAuditPdf } from "../lib/sample-audit-pdf";
import { pdfText } from "../lib/simple-pdf";

describe("sample audit", () => {
  it("is labeled an example for a fictional business and stays out of the client list", () => {
    const copy = [
      sampleAudit.label,
      sampleAudit.title,
      sampleAudit.description,
      sampleAudit.lede,
      sampleAudit.close,
      ...sampleAudit.items.flatMap((item) => [item.title, item.observation, item.recommendation]),
    ].join(" ");
    assert.equal(sampleAudit.label, "Example only");
    assert.match(copy, /fictional|Example only/);
    assert.match(copy, /Wait/);
    assert.equal(copy.includes("\u2014"), false);
    assert.equal(copy.includes("$"), false);
    assert.equal(copy.toLowerCase().includes("testimonial"), false);
    for (const business of site.implementations) {
      assert.equal(copy.includes(business.name), false, business.name);
    }
    const names: readonly string[] = site.implementations.map((item) => item.name);
    assert.equal(names.includes(sampleAudit.business), false);
  });

  it("stays on the sample page and hospitality, and is linked from services", () => {
    const contact = readFileSync("app/contact/page.tsx", "utf8");
    const services = readFileSync("app/services/page.tsx", "utf8");
    const hospitality = readFileSync("app/who-we-help/[slug]/page.tsx", "utf8");
    const preview = readFileSync("components/AuditConversion.tsx", "utf8");
    assert.equal(contact.includes("SampleAuditPreview"), false);
    assert.equal(services.includes("<SampleAuditPreview />"), false);
    assert.match(hospitality, /<DoanWorkflow \/>/);
    assert.match(preview, /sampleAudit\.path/);
    assert.match(services, /sampleAudit\.path/);
    const entry = sitemap().find(
      (item) => item.url === new URL(sampleAudit.path, site.url).toString(),
    );
    assert.ok(entry);
    assert.equal(entry?.lastModified, sampleAudit.updated);
  });

  it("offers a matching PDF download and print link", () => {
    const page = readFileSync("app/sample-audit/page.tsx", "utf8");
    assert.match(page, /sampleAudit\.pdfPath/);
    assert.match(page, /Download the PDF/);
    assert.match(page, /Print this list/);
    assert.equal(sampleAudit.pdfPath, "/sample-audit.pdf");
    const pdf = pdfText(sampleAuditPdf());
    assert.match(pdf, /^%PDF-1\.4/);
    assert.match(pdf, /Linden Events/);
    assert.match(pdf, /Booking replies/);
    assert.match(pdf, /Follow-up after an event/);
    assert.match(pdf, /A standing marketing draft/);
    assert.match(pdf, /Example only/);
    assert.equal(pdf.includes("$"), false);
    const route = readFileSync("app/sample-audit.pdf/route.ts", "utf8");
    assert.match(route, /application\/pdf/);
    assert.match(route, /adtell-sample-audit\.pdf/);
  });
});
