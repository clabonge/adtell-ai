import { sampleBaseline, savingsMeasurement } from "@/content/sample-baseline";

export type Faq = {
  question: string;
  answer: string;
  link?: { href: string; label: string };
};

export const faqs: Faq[] = [
  {
    question: "What is the free AI savings audit?",
    answer:
      "A conversation, on-site locally or by video, about the workflows you already know are slow or expensive. We reply within one business day. Afterward you get a written one-page ranked list of opportunities and a recommendation for the next step, which may be to do nothing yet. It is free. It is not a software demo.",
  },
  {
    question: "What is an outsourced AI department?",
    answer:
      "It is the AI implementation team you pay instead of hiring one inside the company. We scope the work in a free audit, ship defined workflows, and stay on a retainer when you want the team to continue. Your people still own customers, money, and the brand. The department connects repetitive work across sales, marketing, and operations. Those departments stay in place.",
  },
  {
    question: "Which industries do you work with?",
    answer:
      "We have helped businesses in fiber optics, technical training, furniture, spirits, wine, a public market, and property management. The offer is not limited to those industries. If the work is repetitive and the cost is real, the audit is how we find out whether we can help.",
  },
  {
    question: "How much does implementation cost?",
    answer:
      "A starter workflow is one workflow on tools you already use, at $2,500–$7,500. Implementation projects start at $10,000 and are quoted from a defined workflow. You can also pay 25% of the measured savings and keep the other 75%, when the cost can be counted. An assessment and roadmap, when you need a plan before a build, is $2,500–$7,500. A monthly retainer starts at $1,500 per month. Team workshops are quoted for the group. The free audit is where we put a price, the share, or both in front of you.",
  },
  {
    question: "Can we pay a share of the savings?",
    answer:
      "Yes. On work where the cost can be counted, you can pay 25% of the measured savings and keep the other 75%. Before work starts, we agree a measured baseline with you in writing. Savings are measured against that baseline and reviewed together. Billing is monthly on the measured savings. Illustration only: if a change saves $4,000 a month, you keep $3,000 and pay $1,000. That example is not a client result. You can take the share, a fixed price, or both. If the savings cannot be counted, we quote a price. The audit itself stays free.",
    link: { href: sampleBaseline.path, label: sampleBaseline.linkLabel },
  },
  {
    question: "How do you measure savings?",
    answer: savingsMeasurement.body,
    link: { href: sampleBaseline.path, label: sampleBaseline.linkLabel },
  },
  {
    question: "What if the AI gets something wrong?",
    answer:
      "A person reviews drafts. Before the build, we agree in writing what the workflow must do. Those are the acceptance criteria. During the 30-day tuning period, we fix anything that falls short at no extra charge. If it still does not meet the agreed criteria at the end of tuning, you do not pay the final 25%, and you keep everything built so far.",
  },
  {
    question: "Will this replace our team?",
    answer:
      "The work we take on is the repetitive first pass: drafts, lookups, status, and handoffs. A person stays accountable for customers, money, and anything that carries risk. The aim is to remove hours, not to pretend a model is a manager.",
  },
  {
    question: "Do you sell a software product?",
    answer:
      "Adtell.ai is a consulting practice. BespokeQuote.furniture is a system we built for BCLE Furniture that furniture makers can try. We build similar systems for other businesses. We implement workflows using tools that fit the job, and we will say so if a tool you already pay for is enough.",
    link: { href: "https://bespokequote.furniture", label: "BespokeQuote.furniture" },
  },
  {
    question: "Who owns what you build, and are we locked in?",
    answer:
      "You own the accounts and anything we build. We remove our access when the engagement ends. There is no long-term lock-in.",
    link: { href: "/cfo-brief", label: "CFO brief" },
  },
  {
    question: "Which businesses have you helped?",
    answer:
      "We helped FiberOptics.com, The Fiber School, BCLE Furniture, Doan Distillery, CapoVino, Trolley Barn Public Market, and Ivers Property Management implement AI automation. Each note says what that automation does.",
  },
  {
    question: "What should we send before the audit?",
    answer:
      "Your name, a work email, the company, and a description of the work that costs the most time or money. A phone number, what you are interested in, how you heard about us, industry, and company size are optional. Specific workflows are more useful than a list of tools.",
  },
  {
    question: "What should we keep out of the form?",
    answer:
      "Do not send secrets, customer lists, or credentials. Tell us only what you are comfortable sharing to scope a first conversation. Access and handling belong in writing once a paid engagement is real, not in a public form.",
  },
];
