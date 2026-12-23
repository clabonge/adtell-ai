import { Suspense } from "react";
import { ContactForm } from "@/components/ContactForm";
import { WhatHappensNext } from "@/components/WhatHappensNext";
import Link from "next/link";
import { Container, PageHero } from "@/components/ui";
import { auditOffer, founderCallNote } from "@/content/audit";
import { workingSessionNote } from "@/content/process";
import { securityPage } from "@/content/security";
import { sampleAudit } from "@/content/sample-audit";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact us",
  description:
    "Request your free AI audit. Tell Adtell.ai your name, email, company, and the work that costs the most.",
  path: "/contact",
});

function clipParam(value: string | string[] | undefined, max: number): string {
  const text = Array.isArray(value) ? value[0] : value;
  if (typeof text !== "string") return "";
  return text.replace(/\s+/g, " ").trim().slice(0, max);
}

export default function ContactPage(props: {
  searchParams: Promise<{ industry?: string | string[]; weekly_time?: string | string[] }>;
}) {
  return (
    <>
      <PageHero
        kicker="Contact"
        title="Contact us"
        lede="Request your free AI audit."
        crumbs={[{ name: "Contact us", path: "/contact" }]}
        cta={{ href: "#audit-request", label: auditOffer.cta }}
        after={
          <p className="mt-4">
            <Link
              href={sampleAudit.path}
              className="text-sm font-semibold text-oxblood underline underline-offset-4"
            >
              See an example one-page audit
            </Link>
          </p>
        }
      />
      <section id="audit-request" className="scroll-mt-24">
        <Container className="grid gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.8fr)]">
          <div>
            <p className="text-lg leading-relaxed text-ivory">{founderCallNote}</p>
            <p className="mt-3 text-base leading-relaxed text-quiet">{workingSessionNote}</p>
            <p className="mt-3 text-base leading-relaxed text-quiet">
              {securityPage.sections.find((section) => section.title === "NDA")?.paragraphs[0]}{" "}
              <Link href={securityPage.path} className="font-semibold text-oxblood underline underline-offset-4">
                Security
              </Link>
            </p>
            <div className="mt-6">
              <Suspense fallback={<ContactForm />}>
                <PrefilledContactForm searchParams={props.searchParams} />
              </Suspense>
            </div>
          </div>
          <div>
            <WhatHappensNext />
            <h2 className="mt-12 font-serif text-3xl tracking-tight">Write directly</h2>
            <p className="mt-4 text-base leading-relaxed text-quiet">
              Email{" "}
              <a
                className="font-semibold text-oxblood underline underline-offset-4"
                href={`mailto:${site.email}`}
              >
                {site.email}
              </a>
              , or use the{" "}
              <a
                className="font-semibold text-oxblood underline underline-offset-4"
                href="#audit-request"
              >
                audit form
              </a>
              . Include your name, company, and the work that costs the most. Leave out
              secrets, customer lists, and passwords.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}

async function PrefilledContactForm({
  searchParams,
}: {
  searchParams: Promise<{
    industry?: string | string[];
    weekly_time?: string | string[];
    interest?: string | string[];
  }>;
}) {
  const query = await searchParams;
  const industry = clipParam(query.industry, 120);
  const weeklyTime = clipParam(query.weekly_time, 500);
  const interest = clipParam(query.interest, 200);
  return (
    <ContactForm initialIndustry={industry} initialWeeklyTime={weeklyTime} initialInterest={interest} />
  );
}
