import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import CfoBriefPage from "../app/cfo-brief/page";
import HomePage from "../app/page";
import HowItWorksPage from "../app/how-it-works/page";
import PrivacyPage from "../app/privacy/page";
import SecurityPage from "../app/security/page";
import ServicesPage from "../app/services/page";
import WhoWeHelpPage from "../app/who-we-help/page";
import { founderCallNote } from "../content/audit";
import { cfoBeforeYouSign } from "../content/cfo-brief";
import { privacyUpdated } from "../content/legal";
import { fitChecklist, workingSessionNote } from "../content/process";
import { toolsStrip } from "../content/tools";
import { cfoBriefPdf } from "../lib/cfo-brief-pdf";
import { pdfText } from "../lib/simple-pdf";

function read(path: string) {
  return readFileSync(path, "utf8");
}

describe("December approved website improvements", () => {
  it("puts the combined payback worksheet and vendor-vetting box on the CFO brief", () => {
    const html = renderToStaticMarkup(createElement(CfoBriefPage));
    assert.match(html, /Savings and payback/);
    assert.match(html, /Hours per week on the task/);
    assert.match(html, /Loaded hourly cost/);
    assert.match(html, /Monthly saving/);
    assert.match(html, /First-year total, starter workflow/);
    assert.equal(html.includes("Monthly saving you enter"), false);
    assert.equal(/savings-share/i.test(html), false);
    assert.equal(/25% of the measured savings/i.test(html), false);
    assert.match(html, new RegExp(cfoBeforeYouSign.title));
    for (const point of cfoBeforeYouSign.points) assert.match(html, new RegExp(point.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.equal(/insurance/i.test(html), false);
    const pdf = pdfText(cfoBriefPdf());
    assert.match(pdf, /Savings and payback/);
    assert.match(pdf, /Before you sign, you get in writing/);
    assert.equal(/savings-share/i.test(pdf), false);
    assert.equal(read("app/cfo-brief/page.tsx").includes("FirstYearCost"), false);
    assert.match(read("app/cfo-brief/page.tsx"), /includeSavingsShare=\{false\}/);
    assert.match(read("components/SavingsCalculator.tsx"), /paybackFallback\(monthlySaving\)/);
  });

  it("removes the try-it preview warning from the security page", () => {
    const html = renderToStaticMarkup(createElement(SecurityPage));
    assert.equal(/try-it preview/i.test(html), false);
    assert.equal(/OpenAI/.test(html), false);
    assert.match(html, /named in the written agreement/);
    const source = `${read("app/security/page.tsx")}\n${read("content/security.ts")}`;
    assert.equal(/try-it/i.test(source), false);
  });

  it("shows measured results and the published tool stack near the top of the homepage", () => {
    const html = renderToStaticMarkup(createElement(HomePage));
    const resultsAt = html.indexOf("Measured results from businesses we helped");
    const toolsAt = html.indexOf(toolsStrip.title);
    const helpedAt = html.indexOf("Businesses we have helped");
    assert.ok(resultsAt > 0 && toolsAt > resultsAt && helpedAt > toolsAt);
    assert.match(html, /up to three days/);
    assert.match(html, /24 hours/);
    assert.match(html, /2\.5 times previous efficiency/);
    assert.equal((html.match(/2\.5 times previous efficiency/g) ?? []).length, 1);
    for (const tool of toolsStrip.tools) assert.match(html, new RegExp(tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.equal(/HubSpot[\s\S]{0,80}(Adtell|The Fiber School)/.test(html), false);
    const services = renderToStaticMarkup(createElement(ServicesPage));
    assert.match(services, new RegExp(toolsStrip.title));
    for (const tool of toolsStrip.tools) assert.match(services, new RegExp(tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  });

  it("adds the founder line and working-session note on contact, without 30-minute wording", () => {
    const contact = read("app/contact/page.tsx");
    assert.match(contact, /founderCallNote/);
    assert.match(contact, /workingSessionNote/);
    assert.ok(contact.indexOf("founderCallNote") < contact.indexOf("<ContactForm"));
    assert.equal(founderCallNote, "You'll speak directly with Chris LaBonge, Founder and President.");
    assert.equal(contact.includes("30 minute"), false);
    assert.equal(contact.includes("30-minute"), false);
    assert.equal(workingSessionNote.includes("30"), false);
  });

  it("adds a good-fit checklist and working-session note on how it works", () => {
    const html = renderToStaticMarkup(createElement(HowItWorksPage));
    assert.match(html, new RegExp(workingSessionNote.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(html, new RegExp(fitChecklist.title));
    assert.match(html, /Good fit/);
    assert.match(html, /Wait for now/);
    for (const item of [...fitChecklist.goodFit, ...fitChecklist.wait]) {
      assert.match(html, new RegExp(item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    }
    assert.equal(html.includes("30-minute"), false);
  });

  it("syncs privacy with the live contact form fields and updates the date", () => {
    const html = renderToStaticMarkup(createElement(PrivacyPage));
    assert.match(html, /phone number/);
    assert.match(html, /what you are interested in/);
    assert.match(html, /how you heard about us/);
    assert.match(html, /Industry, company size/);
    assert.equal(/optional preview/i.test(html), false);
    assert.match(html, new RegExp(`Last updated ${privacyUpdated}`));
    assert.equal(privacyUpdated, "December 22, 2026");
    const form = read("components/ContactForm.tsx");
    assert.match(form, /Best phone number/);
    assert.match(form, /What are you interested in\?/);
    assert.match(form, /How did you hear about us\?/);
  });

  it("closes navigation dead ends on who we help, CapoVino cards, and county copy", () => {
    const who = renderToStaticMarkup(createElement(WhoWeHelpPage));
    assert.match(who, /href="\/case-studies"/);
    assert.match(who, /href="\/sample-audit"/);
    assert.match(who, /href="\/demo\/bespokequote"/);
    const home = renderToStaticMarkup(createElement(HomePage));
    assert.match(home, /href="\/who-we-help\/hospitality-and-events"/);
    const about = read("app/about/page.tsx");
    assert.match(about, /ImplementationHighlights/);
    const bucks = read("content/counties.ts");
    assert.equal(bucks.includes("We do not publish a street address"), false);
    assert.match(bucks, /We come to the room where the work happens/);
  });
});
