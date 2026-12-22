import Link from "next/link";
import { AuditBand } from "@/components/AuditBand";
import { Container, PageHero } from "@/components/ui";
import {
  fitChecklist,
  processBoundaries,
  dataHandling,
  processIntro,
  processNeeds,
  processSteps,
  workingSessionNote,
} from "@/content/process";
import { auditCta, auditPath } from "@/content/nav";
import { sampleAudit } from "@/content/sample-audit";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "How it works",
  description:
    "How an Adtell.ai engagement runs: a free savings audit, a ranked recommendation, and a fixed price or 25% of measured savings when the workflow earns it.",
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        kicker={processIntro.kicker}
        title={processIntro.title}
        lede={processIntro.lede}
        crumbs={[{ name: "How it works", path: "/how-it-works" }]}
        cta={{ href: auditPath, label: auditCta }}
        after={
          <>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-quiet">{workingSessionNote}</p>
            <p className="mt-4">
              <Link
                href={sampleAudit.path}
                className="text-sm font-semibold text-oxblood underline underline-offset-4"
              >
                See an example one-page audit
              </Link>
            </p>
          </>
        }
      />
      <section>
        <Container className="py-14 sm:py-20">
          <ol className="grid gap-12">
            {processSteps.map((step) => (
              <li key={step.number} className="grid gap-3 border-t border-line pt-8 md:grid-cols-[6rem_1fr]">
                <p className="font-serif text-4xl text-oxblood">{step.number}</p>
                <div>
                  <h2 className="font-serif text-3xl tracking-tight">{step.title}</h2>
                  <p className="mt-3 max-w-2xl text-lg leading-relaxed text-quiet">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-2xl text-lg leading-relaxed text-quiet">
            When the work should proceed, that recommendation includes a fixed price, a fee of 25%
            of measured savings, or both.{" "}
            <Link
              href="/services#savings-share"
              className="font-semibold text-oxblood underline underline-offset-4"
            >
              The savings share
            </Link>
          </p>
        </Container>
      </section>
      <section className="border-t border-line">
        <Container className="py-14 sm:py-20">
          <h2 className="font-serif text-3xl tracking-tight">{fitChecklist.title}</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-quiet">{fitChecklist.lede}</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <article className="border border-line p-6">
              <h3 className="font-serif text-2xl tracking-tight">{fitChecklist.goodFitTitle}</h3>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-quiet">
                {fitChecklist.goodFit.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article className="border border-line p-6">
              <h3 className="font-serif text-2xl tracking-tight">{fitChecklist.waitTitle}</h3>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-quiet">
                {fitChecklist.wait.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>
        </Container>
      </section>
      <section className="border-t border-line">
        <Container className="grid gap-12 py-14 sm:py-20 md:grid-cols-2">
          <div>
            <h2 className="font-serif text-3xl tracking-tight">What we need from you</h2>
            <ul className="mt-5 list-disc space-y-3 pl-5 text-base leading-relaxed text-quiet">
              {processNeeds.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-3xl tracking-tight">What we will not do</h2>
            <ul className="mt-5 list-disc space-y-3 pl-5 text-base leading-relaxed text-quiet">
              {processBoundaries.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
      <section className="border-t border-line">
        <Container className="max-w-3xl py-14 sm:py-20">
          <h2 className="font-serif text-3xl tracking-tight">{dataHandling.heading}</h2>
          {dataHandling.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-4 text-lg leading-relaxed text-quiet">
              {paragraph}
            </p>
          ))}
          <p className="mt-4 text-lg leading-relaxed text-quiet">
            What the audit form stores is described on the{" "}
            <a className="font-semibold text-oxblood underline underline-offset-4" href="/privacy">
              privacy page
            </a>
            .
          </p>
        </Container>
      </section>
      <AuditBand />
    </>
  );
}
