import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { cfoBrief, cfoBriefLede } from "../content/cfo-brief";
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
    assert.match(copy, /from \$10,000/);
    assert.match(copy, /from \$1,500 a month/);
    assert.match(copy, /owns the accounts/);
    assert.match(copy, /Tools are in your own name/);
    assert.match(copy, /We remove our access when the engagement ends/);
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
    assert.match(pdf, /owns the accounts/);
    assert.equal(pdf.toLowerCase().includes("cap of"), false);
  });
});
