import Link from "next/link";
import { AuditBand } from "@/components/AuditBand";
import { AuditOffer, AuditRequest, DoanWorkflow } from "@/components/AuditConversion";
import { BclePhoto } from "@/components/BclePhoto";
import { BcleShopStrip } from "@/components/BcleSections";
import { ImplementationHighlights } from "@/components/CompanyLists";
import { FaqList } from "@/components/FaqList";
import { SavingsShare } from "@/components/SavingsShare";
import { WorkflowTry } from "@/components/WorkflowTry";
import { ButtonLink, Container, JsonLd, Kicker } from "@/components/ui";
import { auditRequests } from "@/content/audit";
import { sampleAudit } from "@/content/sample-audit";
import { bcleCaseStudy, bcleHero } from "@/content/bcle";
import { faqs } from "@/content/faqs";
import { costPatterns, departmentPitch, homeServicesIntro } from "@/content/home";
import { auditCta, auditPath } from "@/content/nav";
import { processSteps } from "@/content/process";
import { cfoBrief, cfoResults } from "@/content/cfo-brief";
import { services, starterImplementationSplit, starterOrRoadmap } from "@/content/services";
import { site } from "@/content/site";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { getPosts } from "@/lib/posts";
import { faqJsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: site.name,
  description:
    "Adtell.ai is the outsourced AI department, based in Bucks County, serving Bucks, Montgomery and the Lehigh Valley.",
  path: "/",
});

export default function HomePage() {
  const notes = getPosts("blog").slice(0, 2);

  return (
    <>
      <section className="border-b border-line">
        <Container className="py-12 sm:py-16">
          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div>
              <Kicker>Your outsourced AI department</Kicker>
              <h1 className="mt-4 max-w-3xl font-serif text-[2.7rem] leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                {site.tagline}
              </h1>
            </div>
            <figure>
              <BclePhoto
                name={bcleHero.name}
                alt={bcleHero.alt}
                sizes="(min-width: 1024px) 42vw, 100vw"
                priority
                className="h-auto w-full"
              />
              <figcaption className="mt-2 text-sm leading-relaxed text-quiet">{bcleHero.caption}</figcaption>
            </figure>
          </div>
          <WorkflowTry />
          <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
          <div>
            <p className="max-w-xl text-lg leading-relaxed text-quiet">
              Hire {site.name} as your AI implementation team. We find the repetitive
              work that still sits on payroll and implement the workflows that remove
              it. The first step is a free AI savings audit. {site.localPresence}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={auditPath}>
                {auditCta}
              </ButtonLink>
              <ButtonLink href="/how-it-works" variant="ghost">
                See how it works
              </ButtonLink>
            </div>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-quiet">
              An audit now can be scoped into your 2027 budget.
            </p>
            <p className="mt-3">
              <Link
                href={sampleAudit.path}
                className="text-sm font-semibold text-oxblood underline decoration-oxblood/40 underline-offset-4"
              >
                See an example one-page audit
              </Link>
            </p>
          </div>
          <aside className="sheet bg-ivory p-6 text-ink">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-quiet-ink">
              Published starting points
            </p>
            <table className="mt-4 w-full table-fixed text-left">
              <caption className="sr-only">Service starting prices</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Service</th>
                  <th scope="col">Price</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.slug} className="border-t border-line">
                    <th scope="row" className="py-3 pr-3 text-sm font-medium break-words">
                      <Link href={`/services#${service.slug}`} className="hover:text-oxblood-ink">
                        {service.name}
                      </Link>
                    </th>
                    <td className="py-3 text-right font-serif text-lg text-oxblood-ink">
                      <span className="block">{service.priceLabel}</span>
                      {service.priceAside ? (
                        <span className="mt-1 block font-sans text-xs font-normal leading-snug text-quiet-ink">
                          {service.priceAside}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-sm leading-relaxed text-quiet-ink">{starterImplementationSplit}</p>
            <p className="mt-4 text-sm leading-relaxed text-quiet-ink">{starterOrRoadmap}</p>
            <p className="mt-4 text-sm leading-relaxed text-quiet-ink">
              If a fixed-price build doesn&apos;t meet the criteria we agreed in writing after 30 days of tuning, you don&apos;t pay the final 25%, and you keep what was built.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-quiet-ink">
              <Link href="/services#savings-share" className="font-semibold text-oxblood-ink underline underline-offset-4">
                Or pay 25% of measured savings instead of a fixed price.
              </Link>
            </p>
            <p className="mt-4 text-sm leading-relaxed text-quiet-ink">
              <Link href={cfoBrief.path} className="font-semibold text-oxblood-ink underline underline-offset-4">
                Sending this to your CFO? Read the one-page brief.
              </Link>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-quiet-ink">
              <Link href={cfoBrief.pdfPath} className="font-semibold text-oxblood-ink underline underline-offset-4">
                Download the CFO brief (PDF)
              </Link>
            </p>
          </aside>
          </div>
        </Container>
      </section>

      <BcleShopStrip />
      <AuditOffer />
      <DoanWorkflow />

      <section>
        <Container className="py-16 sm:py-24">
          <Kicker>Where the money goes</Kicker>
          <h2 className="mt-4 max-w-2xl font-serif text-4xl tracking-tight sm:text-5xl">
            The expensive work is usually ordinary.
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-quiet">
            Most AI projects start with a tool. The ones that save money start with a
            cost: hours spent moving information, answering the same question, or
            rebuilding a report.
          </p>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {costPatterns.map((pattern) => (
              <li key={pattern.title} className="border-t-2 border-oxblood pt-5">
                <h3 className="font-serif text-2xl tracking-tight">{pattern.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-quiet">{pattern.body}</p>
              </li>
            ))}
          </ul>
          <AuditRequest label={auditRequests.costs} />
        </Container>
      </section>

      <section className="border-t border-line">
        <Container className="py-16 sm:py-24">
          <Kicker>{departmentPitch.kicker}</Kicker>
          <h2 className="mt-4 max-w-3xl font-serif text-4xl tracking-tight sm:text-5xl">
            {departmentPitch.title}
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-quiet">{departmentPitch.lede}</p>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {departmentPitch.points.map((point) => (
              <li key={point.title} className="border-t-2 border-oxblood pt-5">
                <h3 className="font-serif text-2xl tracking-tight">{point.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-quiet">{point.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="border-t border-line">
        <Container className="py-16 sm:py-24">
          <Kicker>Implementations</Kicker>
          <h2 className="mt-4 max-w-3xl font-serif text-4xl tracking-tight sm:text-5xl">
            Businesses we have helped
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-quiet">
            The task we took on, and why it was the place to start.
          </p>
          <div className="mt-10">
            <ImplementationHighlights />
          </div>
        </Container>
      </section>

      <section className="border-t border-line">
        <Container className="py-16 sm:py-24">
          <Kicker>{homeServicesIntro.kicker}</Kicker>
          <div className="mt-4 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="max-w-xl font-serif text-4xl tracking-tight sm:text-5xl">
              {homeServicesIntro.title}
            </h2>
            <p className="max-w-md text-base leading-relaxed text-quiet">
              {homeServicesIntro.lede}
            </p>
          </div>
          <ol className="mt-10 border-t border-line">
            {services.map((service, index) => (
              <li key={service.slug} className="border-b border-line">
                <Link
                  href={`/services#${service.slug}`}
                  className="grid gap-2 py-5 sm:grid-cols-[4rem_1fr_auto] sm:items-baseline sm:gap-6"
                >
                  <span className="font-serif text-xl text-oxblood">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block font-serif text-2xl tracking-tight text-ivory">
                      {service.name}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-quiet">
                      {service.brief}
                    </span>
                  </span>
                  <span className="font-serif text-xl text-ivory sm:text-right">
                    <span className="block">{service.priceLabel}</span>
                    {service.priceAside ? (
                      <span className="mt-1 block font-sans text-xs font-normal leading-snug text-quiet">
                        {service.priceAside}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <SavingsShare />

      <section className="border-t border-line">
        <Container className="py-16 sm:py-24">
          <Kicker>Illustration</Kicker>
          <h2 className="mt-4 max-w-3xl font-serif text-4xl tracking-tight sm:text-5xl">
            What one task costs in a year.
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-quiet">
            Hours per week and a loaded hourly cost. The services page turns that into an annual
            cost and months to pay back a starter workflow at $2,500–$7,500 or an implementation
            from $10,000. Illustration only, not a client result.
          </p>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.14em] text-oxblood">
            Illustration, not a promise.
          </p>
          <p className="mt-8">
            <Link
              href="/services#savings-calculator"
              className="text-sm font-semibold text-oxblood underline decoration-oxblood/40 underline-offset-4"
            >
              Open the illustration
            </Link>
          </p>
        </Container>
      </section>

      <section className="border-t border-line">
        <Container className="py-16 sm:py-24">
          <Kicker>How it works</Kicker>
          <h2 className="mt-4 max-w-2xl font-serif text-4xl tracking-tight sm:text-5xl">
            From a named task to a workflow you can run.
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-2">
            {processSteps.map((step) => (
              <li key={step.number}>
                <p className="font-serif text-3xl text-oxblood">{step.number}</p>
                <h3 className="mt-2 font-serif text-2xl tracking-tight">{step.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-quiet">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10">
            <Link
              href="/how-it-works"
              className="text-sm font-semibold text-oxblood underline decoration-oxblood/40 underline-offset-4"
            >
              The full sequence
            </Link>
          </p>
        </Container>
      </section>

      <section className="border-t border-line">
        <Container className="py-16 sm:py-24">
          <Kicker>BespokeQuote.furniture</Kicker>
          <h2 className="mt-3 max-w-3xl font-serif text-4xl tracking-tight sm:text-5xl">
            <Link href={bcleCaseStudy.path} className="hover:text-oxblood">
              BespokeQuote.furniture at BCLE Furniture
            </Link>
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-quiet">
            In use since September 2026. Measured result. Before, a quote could take up to three days for review and quoting. Now the maximum turnaround is 24 hours.
          </p>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-quiet">
            {cfoResults.productivity}{" "}
            <Link
              href="/case-studies/fiberoptics-com-website-and-outreach"
              className="font-semibold text-oxblood underline decoration-oxblood/40 underline-offset-4"
            >
              FiberOptics.com
            </Link>
            {" and "}
            <Link
              href="/case-studies/the-fiber-school-student-communications"
              className="font-semibold text-oxblood underline decoration-oxblood/40 underline-offset-4"
            >
              The Fiber School
            </Link>
            .
          </p>
        </Container>
      </section>

      {notes.length > 0 ? (
        <section className="border-t border-line">
          <Container className="py-16 sm:py-24">
            <div className="flex items-end justify-between gap-6">
              <div>
                <Kicker>Notes</Kicker>
                <h2 className="mt-4 font-serif text-4xl tracking-tight">From the blog</h2>
              </div>
              <Link
                href="/blog"
                className="hidden text-sm font-semibold text-oxblood underline decoration-oxblood/40 underline-offset-4 sm:inline"
              >
                All notes
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 md:grid-cols-2">
              {notes.map((post) => (
                <li key={post.slug} className="border border-line p-6">
                  <time dateTime={post.date} className="text-sm text-quiet">
                    {formatDate(post.date)}
                  </time>
                  <h3 className="mt-3 font-serif text-2xl tracking-tight">
                    <Link href={`/blog/${post.slug}`} className="hover:text-oxblood">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-quiet">
                    {post.description}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-6 sm:hidden">
              <Link
                href="/blog"
                className="text-sm font-semibold text-oxblood underline underline-offset-4"
              >
                All notes
              </Link>
            </p>
          </Container>
        </section>
      ) : null}

      <section id="faq" className="scroll-mt-24 border-t border-line">
        <Container className="py-16 sm:py-24">
          <Kicker>Questions</Kicker>
          <h2 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">
            Before you book.
          </h2>
          <div className="mt-8">
            <FaqList items={faqs} />
          </div>
          <JsonLd data={faqJsonLd(faqs)} />
        </Container>
      </section>

      <AuditBand />
    </>
  );
}
