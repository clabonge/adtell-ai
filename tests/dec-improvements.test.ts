import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import CfoBriefPage from "../app/cfo-brief/page";
import ContactPage from "../app/contact/page";
import SampleAuditPage from "../app/sample-audit/page";
import ServicesPage from "../app/services/page";
import TermsPage from "../app/terms/page";
import { CompanyLists } from "../components/CompanyLists";
import { withoutRetainer } from "../content/cfo-brief";
import { getIndustry } from "../content/industries";
import { legalUpdated } from "../content/legal";
import { securityPage } from "../content/security";
import { services } from "../content/services";
import { site } from "../content/site";
import { documentTitle, pageMetadata } from "../lib/seo";
import { industryPageTopic } from "../lib/share-titles";

describe("December 22 and 23 website improvements", () => {
  it("gives manufacturing and furniture its own title matching the H1", () => {
    const furniture = getIndustry("manufacturing-and-furniture");
    assert.ok(furniture);
    assert.equal(industryPageTopic(furniture), "Manufacturing and furniture");
    const title = documentTitle(industryPageTopic(furniture), "/who-we-help/manufacturing-and-furniture");
    assert.equal(
      title,
      "Manufacturing and furniture | Bucks, Montgomery and the Lehigh Valley | Adtell.ai",
    );
    const meta = pageMetadata({
      title: industryPageTopic(furniture),
      description: furniture.description,
      path: "/who-we-help/manufacturing-and-furniture",
    });
    assert.deepEqual(meta.title, { absolute: title });
    assert.equal(meta.openGraph?.title, title);
    assert.equal(title.includes("AI quoting for millwork shops"), false);
  });

  it("answers what happens without a retainer on the brief, PDF source, and services", () => {
    const brief = renderToStaticMarkup(createElement(CfoBriefPage));
    const servicesHtml = renderToStaticMarkup(createElement(ServicesPage));
    for (const html of [brief, servicesHtml]) {
      assert.match(html, new RegExp(withoutRetainer.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
      assert.match(html, /keep working without a retainer/);
      assert.match(html, /30 days/);
      assert.match(html, /Occasional updates can be scoped as needed/);
      assert.equal(html.includes("\u2014"), false);
    }
    assert.equal(withoutRetainer.note.split(/(?<=\.)\s+/).filter(Boolean).length, 4);
  });

  it("offers print and PDF download on the sample audit page", () => {
    const html = renderToStaticMarkup(createElement(SampleAuditPage));
    assert.match(html, /href="\/sample-audit\.pdf"/);
    assert.match(html, /Download the PDF/);
    assert.match(html, /Print this list/);
    assert.match(html, /Linden Events/);
  });

  it("describes team workshops from published workshop copy only", () => {
    const workshop = services.find((service) => service.slug === "team-training");
    assert.ok(workshop);
    assert.equal(workshop.priceLabel, "Quoted");
    const copy = [workshop.summary, workshop.audience, ...workshop.includes].join(" ");
    assert.match(copy, /already using AI tools without a shared standard/);
    assert.match(copy, /on-site/);
    assert.match(copy, /by video/);
    assert.match(copy, /stand on its own/);
    assert.equal(/half-day|full-day|half day|full day/i.test(copy), false);
    assert.equal(copy.includes("$"), false);
    const html = renderToStaticMarkup(createElement(ServicesPage));
    assert.match(html, /already using AI tools without a shared standard/);
    assert.equal(html.includes("$2,500"), true);
    assert.equal(html.includes("From $10,000"), true);
    assert.equal(html.includes("From $1,500/mo"), true);
  });

  it("names Adtell Inc. on terms and links Trolley Barn and Ivers to industry pages", () => {
    const terms = renderToStaticMarkup(createElement(TermsPage));
    assert.match(terms, /Adtell Inc\./);
    assert.match(terms, /Last updated December 23, 2026/);
    assert.equal(legalUpdated, "December 23, 2026");
    const cards = renderToStaticMarkup(createElement(CompanyLists));
    assert.match(cards, /href="\/who-we-help\/public-markets-and-retail"/);
    assert.match(cards, /href="\/who-we-help\/property-management"/);
    assert.match(cards, /href="\/who-we-help\/hospitality-and-events"/);
    assert.equal(site.holdingCompany, "Adtell Inc.");
  });

  it("puts the NDA note and security link beside the contact form", async () => {
    const page = await ContactPage({ searchParams: Promise.resolve({}) });
    const html = renderToStaticMarkup(page);
    const nda = securityPage.sections.find((section) => section.title === "NDA")?.paragraphs[0];
    assert.ok(nda);
    assert.match(html, /NDA is available on request/);
    assert.match(html, /href="\/security"/);
    const contact = readFileSync("app/contact/page.tsx", "utf8");
    const form = readFileSync("components/ContactForm.tsx", "utf8");
    assert.match(contact, /securityPage/);
    assert.match(form, /NDA is available on request/);
    assert.match(form, /href="\/security"/);
    assert.equal(contact.includes("30-minute"), false);
  });

  it("names BCLE Furniture on the Quakertown line in the firm voice", () => {
    const page = readFileSync("app/ai-consulting/[slug]/page.tsx", "utf8");
    assert.match(
      page,
      /We helped Doan Distillery, Trolley Barn Public Market, and BCLE Furniture in Quakertown/,
    );
    assert.equal(/\bour own company\b|\bour own shop\b/i.test(page), false);
  });
});
