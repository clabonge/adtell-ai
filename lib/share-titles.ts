import { bespokeQuoteDemo } from "@/content/bespokequote-demo";
import { cfoBrief } from "@/content/cfo-brief";
import { counties, countyPath } from "@/content/counties";
import { industries, industryPath, whoWeHelp, type Industry } from "@/content/industries";
import { sampleAudit } from "@/content/sample-audit";
import { sampleBaseline } from "@/content/sample-baseline";
import { securityPage } from "@/content/security";
import { site } from "@/content/site";
import { getPosts } from "@/lib/posts";
import { documentTitle } from "@/lib/seo";

export const defaultShareTitle = site.name;

export function normalizeShareTitle(raw: string): string {
  return raw.replace(/[\r\n\t]+/g, " ").trim().slice(0, 140);
}

export function industryPageTopic(industry: Industry): string {
  return industry.slug === "manufacturing-and-furniture"
    ? "AI quoting for millwork shops, by video"
    : industry.name;
}

/**
 * Every title a page passes to `pageMetadata`. The share-image route renders
 * only these, so a page whose title is missing here gets the default card.
 */
function pageTopics(): Array<[topic: string, path: string]> {
  return [
    [site.name, "/"],
    ["The firm behind the work", "/about"],
    ["Notes on cutting operating cost", "/blog"],
    ["Case studies", "/case-studies"],
    ["Contact us", "/contact"],
    ["How it works", "/how-it-works"],
    ["Privacy", "/privacy"],
    ["Services and pricing", "/services"],
    ["Terms", "/terms"],
    [bespokeQuoteDemo.title, bespokeQuoteDemo.path],
    [cfoBrief.title, cfoBrief.path],
    [sampleAudit.title, sampleAudit.path],
    [sampleBaseline.title, sampleBaseline.path],
    [securityPage.title, securityPage.path],
    [whoWeHelp.title, whoWeHelp.path],
    ...industries.map((industry): [string, string] => [
      industryPageTopic(industry),
      industryPath(industry),
    ]),
    ...counties.map((county): [string, string] => [county.title, countyPath(county)]),
    ...getPosts("blog").map((post): [string, string] => [post.title, `/blog/${post.slug}`]),
    ...getPosts("case-studies").map((post): [string, string] => [
      post.title,
      `/case-studies/${post.slug}`,
    ]),
  ];
}

let published: ReadonlySet<string> | undefined;

export function publishedShareTitles(): ReadonlySet<string> {
  published ??= new Set([
    defaultShareTitle,
    ...pageTopics().map(([topic, path]) => normalizeShareTitle(documentTitle(topic, path))),
  ]);
  return published;
}
