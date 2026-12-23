import { savingsMeasurement } from "@/content/sample-baseline";
import { cfoTerms, services, starterOrRoadmap, typicalTimelines } from "@/content/services";
import { bcleCaseStudy } from "@/content/bcle";
import { site } from "@/content/site";

/**
 * One-page brief for the person who signs. Prices and payment terms are
 * the published ones. Do not state how long the 25% fee runs.
 * Do not mention a savings-share fee on this brief.
 */
const toolPoints = cfoTerms.items.find((item) => item.title === "Tool subscriptions")?.points ?? [];

/** Facts already published on the site, gathered for the person who signs. */
/** Published facts about skipping or later ending the optional retainer. */
export const withoutRetainer = {
  title: "What happens without a retainer?",
  note: "Workflows run in the client's own accounts and keep working without a retainer. You own the accounts and anything we build. A retainer is optional, and you can cancel with 30 days' notice. Occasional updates can be scoped as needed.",
} as const;

export const cfoBeforeYouSign = {
  title: "Before you sign, you get in writing",
  points: [
    "Written scope and acceptance criteria before work starts.",
    "Estimated monthly tool costs with zero markup. You pay those costs directly to the providers.",
    "Business-tier AI settings, with no model training on client data.",
    `${site.holdingCompany} is the contracting counterparty.`,
    "An audit now can be scoped into your 2027 budget.",
  ],
} as const;

export const cfoResults = {
  sentence:
    "Measured result. Before, a quote could take up to three days for review and quoting. Now the maximum turnaround is 24 hours.",
  productivity:
    "The measured productivity gain is 2.5 times previous efficiency across the combined work of FiberOptics.com and The Fiber School.",
  doan: "Doan Distillery: In use since May 2026.",
  studies: [
    { name: "BCLE Furniture", path: bcleCaseStudy.path },
    { name: "FiberOptics.com", path: "/case-studies/fiberoptics-com-website-and-outreach" },
    { name: "The Fiber School", path: "/case-studies/the-fiber-school-student-communications" },
    { name: "Doan Distillery", path: "/case-studies/doan-distillery-event-booking" },
  ],
} as const;

/** Month and year come from the clock at render time, so the brief does not keep a fixed month. */
export function cfoBriefLede(now: Date): string {
  const month = now.toLocaleString("en-US", { month: "long", timeZone: "UTC" });
  return `Prices and terms current as of ${month} ${now.getUTCFullYear()}. The final terms are set in each client's written agreement.`;
}

export const cfoBrief = {
  path: "/cfo-brief",
  pdfPath: "/cfo-brief.pdf",
  updated: "2026-12-23",
  title: "A one-page brief for the CFO",
  description:
    "Published prices, the payment schedule, acceptance criteria, and how savings are measured.",
  prices: services.map((service) => ({
    name: service.name,
    price: service.priceLabel,
    aside: service.priceAside,
  })),
  sections: [
    {
      title: "Choosing a Starter or a Roadmap",
      points: [starterOrRoadmap, typicalTimelines],
    },
    {
      title: "Payment schedule",
      points: [...(cfoTerms.items.find((item) => item.title === "Payment schedule")?.points ?? [])],
    },
    {
      title: "If a workflow underperforms",
      points: [...(cfoTerms.items.find((item) => item.title === "If a workflow underperforms")?.points ?? [])],
    },
    {
      title: "Ownership",
      points: [
        "You do. The client owns the accounts and anything we build. Tools are in your own name. We remove our access when the engagement ends.",
      ],
    },
    {
      title: withoutRetainer.title,
      points: [withoutRetainer.note],
    },
    {
      title: "Tool subscriptions",
      points: toolPoints.map((point) =>
        point.startsWith("You pay for software")
          ? "You pay for software and AI tool subscriptions directly."
          : point,
      ),
    },
    {
      title: "Savings and payback",
      points: [
        "Illustration only, not a client result.",
        "Enter the hours a task takes each week and the loaded hourly cost. The monthly saving from those figures flows into the first-year total and payback. You can also enter a monthly saving directly.",
        "The starter line uses the published starter range, $2,500–$7,500.",
        "The implementation line uses the published implementation price, from $10,000.",
        "An optional retainer uses the published retainer price, from $1,500 a month, and includes weekly improvement cycles.",
        "The tool subscription is a line you enter. Leave it blank, or enter a hypothetical monthly amount.",
        "Each first-year total adds that build, twelve months of the retainer when you include it, and twelve months of that tool line.",
        "Payback is the build price divided by the monthly saving minus the monthly retainer and the monthly tool cost.",
      ],
    },
    {
      title: cfoBeforeYouSign.title,
      points: [...cfoBeforeYouSign.points],
    },
    {
      title: "How savings are measured",
      points: ["The audit writes the baseline down.", savingsMeasurement.body],
    },
    {
      title: "Results so far",
      points: [cfoResults.sentence, cfoResults.productivity, cfoResults.doan],
    },
  ],
} as const;
