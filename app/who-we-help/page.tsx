import Link from "next/link";
import { AuditBand } from "@/components/AuditBand";
import { Container, PageHero } from "@/components/ui";
import { industries, industryPath, whoWeHelp } from "@/content/industries";
import { auditCta, auditPath } from "@/content/nav";
import { sampleAudit } from "@/content/sample-audit";
import { bespokeQuoteDemo } from "@/content/bespokequote-demo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: whoWeHelp.title,
  description: whoWeHelp.description,
  path: whoWeHelp.path,
});

export default function WhoWeHelpPage() {
  return (
    <>
      <PageHero
        kicker={whoWeHelp.kicker}
        title={whoWeHelp.heading}
        lede={whoWeHelp.lede}
        crumbs={[{ name: whoWeHelp.title, path: whoWeHelp.path }]}
        cta={{ href: auditPath, label: auditCta }}
      />
      <section>
        <Container className="py-14 sm:py-20">
          <h2 className="font-serif text-3xl tracking-tight">Industries</h2>
          <ul className="mt-8 grid gap-6">
            {industries.map((industry) => (
              <li key={industry.slug}>
                <article className="border border-line p-6 sm:p-8">
                  <h3 className="font-serif text-3xl tracking-tight">
                    <Link href={industryPath(industry)} className="hover:text-oxblood">
                      {industry.name}
                    </Link>
                  </h3>
                  <p className="mt-4 max-w-2xl text-lg leading-relaxed text-quiet">
                    {industry.description}
                  </p>
                  <p className="mt-4 text-sm text-quiet">
                    {industry.businesses.join(", ")}
                  </p>
                </article>
              </li>
            ))}
          </ul>
          <h2 className="mt-14 font-serif text-3xl tracking-tight">See the work</h2>
          <ul className="mt-6 grid gap-3 text-base leading-relaxed text-quiet">
            <li>
              <Link href="/case-studies" className="font-semibold text-oxblood underline underline-offset-4">
                Case studies
              </Link>
            </li>
            <li>
              <Link
                href={sampleAudit.path}
                className="font-semibold text-oxblood underline underline-offset-4"
              >
                Example one-page audit
              </Link>
              . {sampleAudit.label}. It uses a fictional business.
            </li>
            <li>
              <Link
                href={bespokeQuoteDemo.path}
                className="font-semibold text-oxblood underline underline-offset-4"
              >
                BespokeQuote screen recording
              </Link>
            </li>
          </ul>
        </Container>
      </section>
      <AuditBand />
    </>
  );
}
