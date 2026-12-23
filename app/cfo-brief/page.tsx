import Link from "next/link";
import { CfoBriefDate } from "@/components/CfoBriefDate";
import { PrintBrief } from "@/components/PrintBrief";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { Container, PageHero } from "@/components/ui";
import { cfoBeforeYouSign, cfoBrief, cfoResults, withoutRetainer } from "@/content/cfo-brief";
import { sampleBaseline } from "@/content/sample-baseline";
import { auditCta, auditPath } from "@/content/nav";
import { bookingLinkLabel, bookingUrl, briefBookingUrl, briefContactLine } from "@/lib/booking";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: cfoBrief.title,
  description: cfoBrief.description,
  path: cfoBrief.path,
});

export default function CfoBriefPage() {
  const schedule = bookingUrl() ? briefBookingUrl : null;
  return (
    <>
      <div className="print:hidden">
        <PageHero
          kicker="For the person who signs"
          title={cfoBrief.title}
          lede="The final terms are set in each client's written agreement."
          crumbs={[{ name: "Services", path: "/services" }, { name: "CFO brief", path: cfoBrief.path }]}
          cta={{ href: auditPath, label: auditCta }}
        />
      </div>
      <article>
        <Container className="max-w-3xl py-12 sm:py-16 print:py-0">
          <div className="flex flex-wrap items-center gap-4 print:hidden">
            <PrintBrief />
            <Link
              href={cfoBrief.pdfPath}
              className="text-sm font-semibold text-oxblood underline underline-offset-4"
            >
              Download the PDF
            </Link>
            {schedule ? (
              <a
                href={schedule}
                className="text-sm font-semibold text-oxblood underline underline-offset-4"
              >
                {bookingLinkLabel}
              </a>
            ) : null}
          </div>
          <p className="mt-8 hidden text-sm text-quiet print:block">{briefContactLine()}</p>
          <p className="mt-8 text-base leading-relaxed text-quiet">
            <CfoBriefDate />
          </p>
          <h2 className="mt-10 font-serif text-3xl tracking-tight">Published prices</h2>
          <ul className="mt-4 grid gap-3">
            {cfoBrief.prices.map((price) => (
              <li key={price.name} className="flex items-baseline justify-between gap-6 border-b border-line pb-3">
                <span className="text-base text-ivory">
                  {price.name}
                  {price.aside ? <span className="mt-1 block text-sm text-quiet">{price.aside}</span> : null}
                </span>
                <span className="font-serif text-2xl tracking-tight">{price.price}</span>
              </li>
            ))}
          </ul>
          {cfoBrief.sections.map((section) => (
            <section key={section.title} className="mt-10">
              <h2 className="font-serif text-3xl tracking-tight">{section.title}</h2>
              {section.title === "Savings and payback" ? (
                <div className="print:hidden">
                  <SavingsCalculator includeSavingsShare={false} framed={false} />
                </div>
              ) : null}
              {section.title === cfoBeforeYouSign.title ? (
                <ul className="mt-4 grid gap-3">
                  {section.points.map((point) => (
                    <li key={point} className="border border-line p-4 text-base leading-relaxed text-quiet">
                      {point}
                    </li>
                  ))}
                </ul>
              ) : section.title === withoutRetainer.title ? (
                <p className="mt-4 text-base leading-relaxed text-quiet">{withoutRetainer.note}</p>
              ) : (
                <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-quiet">
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
              {section.title === "Results so far" ? (
                <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-quiet">
                  {cfoResults.studies.map((study) => (
                    <li key={study.path}>
                      <Link href={study.path} className="font-semibold text-oxblood underline underline-offset-4">
                        {study.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.title === "How savings are measured" ? (
                <p className="mt-4 text-base leading-relaxed text-quiet">
                  <Link
                    href={sampleBaseline.path}
                    className="font-semibold text-oxblood underline underline-offset-4"
                  >
                    {sampleBaseline.linkLabel}
                  </Link>{" "}
                  or{" "}
                  <Link
                    href={sampleBaseline.pdfPath}
                    className="font-semibold text-oxblood underline underline-offset-4"
                  >
                    download the PDF
                  </Link>
                  . {sampleBaseline.fictionalLabel}
                </p>
              ) : null}
            </section>
          ))}
          <p className="mt-10 text-base leading-relaxed text-quiet">
            <Link href="/security" className="font-semibold text-oxblood underline underline-offset-4">
              How we handle access and client data
            </Link>
            .
          </p>
          <p className="mt-4 text-base leading-relaxed text-quiet">
            The final terms are set in each client&apos;s written agreement.
          </p>
        </Container>
      </article>
    </>
  );
}
