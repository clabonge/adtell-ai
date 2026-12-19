import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { founderSection } from "../content/about";
import {
  bcleAbout,
  bcleCaseStudyProcess,
  bcleDemoPhotos,
  bcleFinishedWork,
  bcleFurnitureGallery,
  bcleHero,
  bcleHomeGallery,
  bcleInstallWork,
  bcleProcess,
  bcleQuoteInset,
  bcleShop,
  deliveredLead,
} from "../content/bcle";
import { furnitureShop } from "../content/industry-examples";

function read(file: string) {
  return readFileSync(file, "utf8");
}

function softwareCount(names: readonly string[]) {
  return names.filter((name) => name.startsWith("bespokequote-")).length;
}

describe("BCLE Furniture photographs", () => {
  it("names BCLE Furniture as the client and BespokeQuote.furniture as the deliverable", () => {
    const files = ["app", "components", "content"];
    const found: string[] = [];
    const banned = [
      "our own shop",
      "our own company",
      "our own companies",
      "own operating businesses",
    ];
    function walk(dir: string) {
      for (const entry of readdirSync(dir)) {
        const full = path.join(dir, entry);
        if (statSync(full).isDirectory()) walk(full);
        else if (/\.(tsx?|md)$/.test(entry)) {
          const text = readFileSync(full, "utf8");
          const lower = text.toLowerCase();
          for (const phrase of banned) {
            if (lower.includes(phrase)) found.push(`${full}: ${phrase}`);
          }
          if (/\btha\b/i.test(text)) found.push(`${full}: THA`);
          if (/duane\s*morris/i.test(text)) found.push(`${full}: client name`);
        }
      }
    }
    for (const root of files) walk(root);
    assert.deepEqual(found, []);
    assert.match(founderSection.paragraphs.join(" "), /Founder and President of Adtell\.ai/);
    assert.equal(founderSection.paragraphs.join(" ").includes("That's where our practice started"), false);
    assert.match(read("content/bcle.ts"), /We delivered BespokeQuote\.furniture for BCLE Furniture/);
    assert.equal(furnitureShop.heading, "What we delivered for BCLE Furniture: BespokeQuote.furniture");
    assert.equal(furnitureShop.href, "https://bespokequote.furniture");
    assert.equal(furnitureShop.lead, deliveredLead);
    assert.match(deliveredLead, /automate their quoting and inventory management/);
  });

  it("leads BCLE sections with shop and product photos and keeps one software inset", () => {
    const home = read("app/page.tsx");
    const about = read("app/about/page.tsx");
    const industry = read("app/who-we-help/[slug]/page.tsx");
    const index = read("app/case-studies/page.tsx");
    const demo = read("app/demo/bespokequote/page.tsx");
    const photo = read("components/BclePhoto.tsx");
    const sections = read("components/BcleSections.tsx");
    const copy = JSON.stringify({
      bcleHero,
      bcleShop,
      bcleAbout,
      bcleProcess,
      bcleQuoteInset,
      bcleHomeGallery,
      bcleFinishedWork,
      bcleFurnitureGallery,
      bcleInstallWork,
      bcleCaseStudyProcess,
      bcleDemoPhotos,
      deliveredLead,
      furnitureShop,
    });

    assert.equal(copy.includes("\u2014"), false);
    assert.equal(copy.includes("$"), false);
    assert.equal(copy.includes("%"), false);
    assert.equal(/proven|result/i.test(copy), false);
    assert.equal(/\bduane\b|\btha\b/i.test(copy), false);

    assert.equal(bcleHero.name, "bcle-reception-desk-walnut-white-01");
    assert.equal(bcleHero.name.startsWith("bespokequote-"), false);
    assert.equal(bcleShop.heading, "Delivered for BCLE Furniture");
    assert.equal(bcleShop.lede, deliveredLead);
    assert.deepEqual(
      bcleProcess.map((item) => item.name),
      ["bcle-selexx-cnc", "bcle-burkle-finishing-line", "bcle-reception-desk-curved-05"],
    );
    assert.equal(bcleQuoteInset.name, "bespokequote-dashboard");
    assert.equal(softwareCount(bcleProcess.map((item) => item.name)), 0);
    assert.equal(softwareCount([bcleQuoteInset.name]), 1);
    assert.deepEqual(
      bcleAbout.photos.map((item) => item.name),
      ["bcle-thermwood-cnc", "bcle-burkle-finishing-line", "bcle-reception-desk-curved-05"],
    );
    assert.equal(bcleAbout.photo.name, "bcle-shop-floor");
    assert.equal(bcleAbout.heading, "Inside BCLE Furniture");
    assert.ok(bcleAbout.photos.every((item) => !item.name.startsWith("bespokequote-")));
    assert.equal(furnitureShop.heading, "What we delivered for BCLE Furniture: BespokeQuote.furniture");
    assert.ok(bcleFurnitureGallery.length >= 6);
    assert.ok(bcleFurnitureGallery.every((item) => !item.name.startsWith("bespokequote-")));
    assert.ok(bcleHomeGallery.every((item) => item.name.startsWith("bcle-")));
    assert.ok(bcleInstallWork.every((item) => item.name.startsWith("bcle-inventory-project-")));
    assert.equal(bcleCaseStudyProcess.at(-1)?.name, "bcle-inventory-project-conference-room-03");
    assert.ok(bcleDemoPhotos.every((item) => !item.name.startsWith("bespokequote-")));

    const published = [
      home,
      about,
      industry,
      index,
      demo,
      sections,
      read("content/bcle.ts"),
    ].join("\n");
    assert.equal(published.includes("bcle-ai-cut-sheet"), false);
    assert.equal(published.includes("chris-labonge"), false);

    const headline = home.indexOf("<h1");
    const heroPhoto = home.indexOf("<BclePhoto");
    const hire = home.indexOf("Hire {site.name}");
    const price = home.indexOf("Published starting points");
    const preview = home.indexOf("<WorkflowTry />");
    const strip = home.indexOf("<BcleShopStrip />");
    const offer = home.indexOf("<AuditOffer />");
    assert.ok(headline > 0 && heroPhoto > headline && hire > heroPhoto && price > hire);
    assert.ok(preview > price && strip > preview && offer > strip);
    assert.match(home, /priority/);
    const hero = home.slice(0, strip);
    assert.match(hero, /items-start/);
    assert.equal(hero.includes("items-end"), false);

    assert.match(about, /bcleAbout\.photo/);
    assert.match(about, /<BcleAboutPractice \/>/);
    assert.equal(about.includes("chris-labonge"), false);
    assert.equal(about.includes("priority"), false);
    const bio = about.indexOf("founderSection.heading");
    const aboutPhoto = about.indexOf("bcleAbout.photo");
    const inside = about.indexOf("<BcleAboutPractice />");
    assert.ok(aboutPhoto > 0 && bio > aboutPhoto && inside > bio);

    assert.match(industry, /manufacturing-and-furniture/);
    assert.match(industry, /<BcleDelivery \/>/);
    assert.equal(industry.includes("FurnitureShop"), false);
    assert.equal(industry.includes("BcleInventoryStory"), false);
    assert.ok(industry.indexOf("<BcleDelivery />") < industry.indexOf("<AuditOffer />"));
    assert.match(industry, /<WorkflowTry /);

    assert.match(index, /bcleIndexPhoto/);
    assert.match(demo, /<BcleDemoPhotos \/>/);

    assert.match(sections, /furnitureShop\.href/);
    assert.match(sections, /furnitureShop\.points/);
    assert.match(sections, /auditCta/);
    assert.match(sections, /bespokequote/);
    assert.match(sections, /max-w-\[14rem\]/);
    assert.equal((sections.match(/<QuoteInset \/>/g) ?? []).length, 2);
    assert.equal((sections.match(/bcleQuoteInset/g) ?? []).length >= 1, true);
    const shop = sections.indexOf("export function BcleShopStrip");
    const aboutSection = sections.indexOf("export function BcleAboutPractice");
    const recording = sections.indexOf("<CaseStudyLink recording");
    assert.ok(shop > 0 && aboutSection > shop && recording > shop && recording < aboutSection);
    assert.equal((sections.match(/<CaseStudyLink/g) ?? []).length, 3);
    assert.equal((sections.match(/<CaseStudyLink recording/g) ?? []).length, 1);
    assert.match(sections, /Watch the \{bespokeQuoteDemo\.duration\}-second recording/);
    assert.match(sections, /bespokeQuoteDemo\.sampleNote/);
    assert.equal(/2[- ]minutes?/i.test(sections), false);
    assert.equal(sections.includes("bcle-ai-cut-sheet"), false);

    assert.match(photo, /<picture>/);
    assert.match(photo, /image\/webp/);
    assert.match(photo, /loading: priority \? "eager" : "lazy"/);
    assert.match(photo, /images\/\$\{shot\.dir\}/);
    assert.match(photo, /bcle\/products/);
    assert.match(photo, /bespokequote/);
    assert.match(photo, /bcle-selexx-cnc/);
  });
});
