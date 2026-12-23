import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { cfoBrief, cfoBriefLede, withoutRetainer } from "../content/cfo-brief";
import { services } from "../content/services";
import { cfoBriefPdf } from "../lib/cfo-brief-pdf";
import { pdfText } from "../lib/simple-pdf";

function briefCopy(): string {
  return [cfoBrief.title, cfoBriefLede(new Date()), ...cfoBrief.sections.flatMap((section) => [section.title, ...section.points])].join(
    " ",
  );
}

describe("cfo brief", () => {
  it("uses published prices and payment terms without a term length, cap, or ownership claim", () => {
    const copy = briefCopy();
    assert.deepEqual(
      cfoBrief.prices.map((price) => price.price),
      services.map((service) => service.priceLabel),
    );
    assert.match(copy, /50% at kickoff and 50% when the roadmap is delivered/);
    assert.match(copy, /50% at signing, 25% when the workflow goes live, and 25% at the end of the 30-day tuning period/);
    assert.match(copy, /Invoices are due within 15 days/);
    assert.match(copy, /30 days' notice/);
    assert.match(copy, /acceptance criteria/);
    assert.match(copy, /you do not pay the final 25%/);
    assert.match(copy, /you keep everything built so far/);
    assert.match(copy, /You pay for software and AI tool subscriptions directly/);
    assert.match(copy, /We do not mark up tool costs/);
    assert.match(copy, /The audit writes the baseline down/);
    assert.match(copy, /Illustration only, not a client result/);
    assert.match(copy, /Hours a task takes each week|hours a task takes each week/);
    assert.match(copy, /Before you sign, you get in writing/);
    assert.match(copy, /Written scope and acceptance criteria before work starts/);
    assert.match(copy, /zero markup/);
    assert.match(copy, /Business-tier AI settings/);
    assert.match(copy, /Adtell Inc\. is the contracting counterparty/);
    assert.match(copy, /scoped into your 2027 budget/);
    assert.equal(/savings-share/i.test(copy), false);
    assert.equal(/25% of the measured savings/i.test(copy), false);
    assert.equal(/insurance/i.test(copy), false);
    assert.match(copy, /from \$10,000/);
    assert.match(copy, /from \$1,500 a month/);
    assert.match(copy, /owns the accounts/);
    assert.match(copy, /Tools are in your own name/);
    assert.match(copy, /We remove our access when the engagement ends/);
    assert.match(copy, new RegExp(withoutRetainer.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(copy, /keep working without a retainer/);
    assert.match(copy, /Occasional updates can be scoped as needed/);
    const now = new Date();
    const month = now.toLocaleString("en-US", { month: "long", timeZone: "UTC" });
    assert.match(copy, new RegExp(`Prices and terms current as of ${month} ${now.getUTCFullYear()}`));
    assert.equal(cfoBriefLede(new Date("2027-01-15T00:00:00Z")).includes("January 2027"), true);
    assert.equal(copy.includes("Published prices on this page are unchanged"), false);
    assert.equal(copy.toLowerCase().includes("cap"), false);
    assert.equal(/term length/i.test(copy), false);
    assert.equal(/\d+\s*(month|months|year|years)/i.test(copy), false);
    assert.equal(copy.includes("\u2014"), false);

    const servicesPage = readFileSync("app/services/page.tsx", "utf8");
    assert.match(servicesPage, /cfoBrief\.path/);
    assert.match(servicesPage, /cfoBrief\.pdfPath/);
    const confirmation = readFileSync("lib/deliver-audit.ts", "utf8");
    assert.match(confirmation, /\/cfo-brief/);

    const pdf = pdfText(cfoBriefPdf());
    assert.match(pdf, /^%PDF-1\.4/);
    assert.match(pdf, /\$2,500/);
    assert.match(pdf, /\$7,500/);
    assert.match(pdf, /One workflow built/);
    assert.match(pdf, /Written plan/);
    assert.equal(pdf.includes("From $5,000"), false);
    assert.equal(pdf.toLowerCase().includes("no cap"), false);
    assert.match(pdf, /From \$10,000/);
    assert.equal(
      cfoBrief.prices.find((price) => price.name === "Starter workflow")?.price,
      "$2,500\u2013$7,500",
    );
    assert.equal(
      cfoBrief.prices.find((price) => price.name === "Starter workflow")?.aside,
      "One workflow built",
    );
    assert.equal(
      cfoBrief.prices.find((price) => price.name === "AI Assessment & Roadmap")?.price,
      "$2,500\u2013$7,500",
    );
    assert.equal(
      cfoBrief.prices.find((price) => price.name === "AI Assessment & Roadmap")?.aside,
      "Written plan",
    );
    assert.match(pdf, /50% at signing/);
    assert.match(pdf, /baseline/);
    assert.match(pdf, /Illustration only, not a client result/);
    assert.match(pdf, /Before you sign, you get in writing/);
    assert.match(pdf, /Adtell Inc/);
    assert.equal(/savings-share/i.test(pdf), false);
    assert.match(pdf, /owns the accounts/);
    assert.match(pdf, /What happens without a retainer/);
    assert.match(pdf, /keep working without a retainer/);
    assert.equal(pdf.toLowerCase().includes("cap of"), false);
  });
});
