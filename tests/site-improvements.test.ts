import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AboutPage from "../app/about/page";
import ServicesPage from "../app/services/page";
import { ContactForm } from "../components/ContactForm";
import { founderSection } from "../content/about";
import { bespokeQuoteDemo } from "../content/bespokequote-demo";
import { cfoResults } from "../content/cfo-brief";
import { services } from "../content/services";

describe("approved site improvements", () => {
  it("shows measured results above the services pricing tiers without changing prices", () => {
    const html = renderToStaticMarkup(createElement(ServicesPage));
    const resultsAt = html.indexOf("Results so far");
    const pricingAt = html.indexOf(services[0]?.name ?? "Free AI savings audit");
    assert.ok(resultsAt > 0);
    assert.ok(pricingAt > resultsAt);
    assert.match(html, /businesses we helped/);
    assert.match(html, /up to three days/);
    assert.match(html, /24 hours/);
    assert.match(html, /2\.5 times previous efficiency/);
    assert.match(html, /BCLE Furniture/);
    assert.match(html, /FiberOptics\.com/);
    assert.match(html, /The Fiber School/);
    assert.match(html, new RegExp(`href="${cfoResults.studies[0].path}"`));
    assert.match(html, new RegExp(`href="${cfoResults.studies[1].path}"`));
    assert.match(html, new RegExp(`href="${cfoResults.studies[2].path}"`));
    assert.equal(html.includes("$2,500"), true);
    assert.equal(html.includes("From $10,000"), true);
    assert.equal(html.includes("From $1,500/mo"), true);
    assert.equal(/\bour own company\b|\bour own shop\b/i.test(html), false);
    assert.match(html, /HubSpot/);
    assert.equal(/HubSpot[\s\S]{0,80}(Adtell|The Fiber School)/.test(html), false);
    assert.equal(/\btha\b/i.test(html), false);
    assert.equal(html.includes("\u2014"), false);

    const page = readFileSync("app/services/page.tsx", "utf8");
    const stripAt = page.indexOf("<ResultsStrip />");
    const tiersAt = page.indexOf("services.map");
    assert.ok(stripAt > 0 && tiersAt > stripAt);
  });

  it("keeps the four required contact fields visible and tucks optional fields behind a toggle", () => {
    const html = renderToStaticMarkup(createElement(ContactForm));
    assert.match(html, />Name</);
    assert.match(html, />Email</);
    assert.match(html, />Company</);
    assert.match(html, /The work that costs the most time or money/);
    assert.match(html, /Add optional details/);
    assert.match(html, /aria-expanded="false"/);
    assert.match(html, /aria-controls="/);
    assert.match(html, /hidden=""/);
    assert.match(html, /Industry/);
    assert.match(html, /Company size/);
    assert.match(html, /Best phone number/);
    assert.match(html, /What are you interested in\?/);
    assert.match(html, /How did you hear about us\?/);
    assert.match(html, /Request a free AI audit/);

    const prefilled = renderToStaticMarkup(
      createElement(ContactForm, { initialIndustry: "Hospitality", initialInterest: "Starter workflow" }),
    );
    assert.match(prefilled, /aria-expanded="true"/);
    assert.match(prefilled, /Hide optional details/);
    assert.equal(prefilled.includes('hidden=""'), false);
  });

  it("uses one payback worksheet on services so the monthly saving feeds first-year totals", () => {
    const html = renderToStaticMarkup(createElement(ServicesPage));
    assert.match(html, /Savings and payback/);
    assert.match(html, /Hours per week on the task/);
    assert.match(html, /Loaded hourly cost/);
    assert.match(html, /Monthly saving/);
    assert.match(html, /First-year total, starter workflow/);
    assert.match(html, /First-year total, implementation/);
    assert.equal((html.match(/Hours per week on the task/g) ?? []).length, 1);
    assert.equal((html.match(/Monthly tool subscription you pay/g) ?? []).length, 1);
    assert.equal(html.includes("First-year total</h3>"), false);

    const calculator = readFileSync("components/SavingsCalculator.tsx", "utf8");
    assert.match(calculator, /illustrateTask/);
    assert.match(calculator, /illustrateFirstYear/);
    assert.match(calculator, /task\.monthlySaving/);
    assert.equal(calculator.includes("FirstYearCost"), false);
    assert.equal(calculator.includes("<h3"), false);
  });

  it("links the founder LinkedIn profile from the about page", () => {
    assert.equal(founderSection.linkedin, "https://www.linkedin.com/in/christopher-labonge-730b695");
    const html = renderToStaticMarkup(createElement(AboutPage));
    assert.match(
      html,
      /href="https:\/\/www\.linkedin\.com\/in\/christopher-labonge-730b695"/,
    );
    assert.match(html, /target="_blank"/);
    assert.match(html, /rel="noopener noreferrer"/);
    assert.match(html, /Chris LaBonge on LinkedIn/);
    const bioAt = html.indexOf(founderSection.heading);
    const linkAt = html.indexOf(founderSection.linkedin);
    assert.ok(bioAt > 0 && linkAt > bioAt);
  });

  it("replaces leftover 30-minute audit wording on the demo page and leaves confirmation emails", () => {
    assert.match(
      bespokeQuoteDemo.shopBody,
      /free AI savings audit, on-site locally or by video/,
    );
    assert.equal(bespokeQuoteDemo.shopBody.includes("30-minute"), false);
    const confirmation = readFileSync("lib/deliver-audit.ts", "utf8");
    assert.match(confirmation, /free 30-minute conversation, on-site locally or by video/);
    const pages = [
      "app/page.tsx",
      "app/services/page.tsx",
      "app/about/page.tsx",
      "app/contact/page.tsx",
      "app/demo/bespokequote/page.tsx",
      "content/bespokequote-demo.ts",
      "content/audit.ts",
      "content/faqs.ts",
      "content/services.ts",
    ];
    for (const path of pages) {
      assert.equal(readFileSync(path, "utf8").includes("30-minute"), false, path);
    }
  });
});
