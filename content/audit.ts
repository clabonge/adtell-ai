export const companySizes = [
  { value: "1-10", label: "1–10 people" },
  { value: "11-50", label: "11–50 people" },
  { value: "51-200", label: "51–200 people" },
  { value: "201-1000", label: "201–1,000 people" },
  { value: "1000-plus", label: "More than 1,000 people" },
] as const;

export type CompanySize = (typeof companySizes)[number]["value"];

export const founderCallNote =
  "You'll speak directly with Chris LaBonge, Founder and President.";

export const auditOffer = {
  title: "What the free audit gives you",
  points: [
    "A conversation, on-site locally or by video.",
    "A written one-page ranked list of what to automate first, and what to leave alone, within 48 hours of your call.",
    "Free, and the recommendation can be to wait.",
  ],
  cta: "Request a free AI audit",
  reply: "We reply within one business day.",
} as const;

export const hearAboutOptions = [
  { value: "search", label: "Search" },
  { value: "referral", label: "Someone referred us" },
  { value: "case-study", label: "A case study on this site" },
  { value: "other", label: "Other" },
] as const;

export const auditRequests = {
  costs: "Find which of these costs you most",
  handoff: "Request a free AI audit",
  calculator: "Get these numbers checked for free",
  calculatorNote: "The audit writes the baseline down. Free, no obligation.",
} as const;

/**
 * When the written one-page list is sent. Chris set this phrase.
 * An empty string omits the timeframe from the timeline.
 */
export const writtenListTurnaround: string = "within 48 hours of your call";

export const auditNext = {
  title: "What happens next",
  reply: "We reply within one business day.",
  conversation: "A conversation, on-site locally or by video.",
  writtenList:
    "A written one-page ranked list of what to automate first, and what to leave alone",
  wait: "The recommendation can be to wait.",
} as const;

export function writtenListStep(): string {
  const list = writtenListTurnaround
    ? `${auditNext.writtenList}, ${writtenListTurnaround}.`
    : `${auditNext.writtenList}.`;
  return `${list} ${auditNext.wait}`;
}

export const auditExpect = [
  "The free audit is a conversation, on-site locally or by video.",
  "We reply within one business day.",
  "Afterward you get a written one-page ranked list of opportunities.",
  "We read what you send before the conversation.",
  "The recommendation can be to wait.",
  "When the work should proceed, you get a fixed price, a 25% share of measured savings, or both.",
];
