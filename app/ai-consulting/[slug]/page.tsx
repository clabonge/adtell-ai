import Link from "next/link";
import { notFound } from "next/navigation";
import { WorkflowTry } from "@/components/WorkflowTry";
import { AuditBand } from "@/components/AuditBand";
import { Container, JsonLd, PageHero } from "@/components/ui";
import { CountyBusinesses } from "@/components/CompanyLists";
import { counties, countyPath, getCounty } from "@/content/counties";
import { cfoBrief } from "@/content/cfo-brief";
import { auditCta, auditPath } from "@/content/nav";
import { services } from "@/content/services";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, countyServiceJsonLd } from "@/lib/structured-data";

export function generateStaticParams() {
  return counties.map((county) => ({ slug: county.slug }));
}

export async function generateMetadata(props: PageProps<"/ai-consulting/[slug]">) {
  const { slug } = await props.params;
  const county = getCounty(slug);
  if (!county) return { title: "AI consulting" };
  return pageMetadata({
    title: county.title,
    description: county.description,
    path: countyPath(county),
  });
}

export default async function CountyPage(props: PageProps<"/ai-consulting/[slug]">) {
  const { slug } = await props.params;
  const county = getCounty(slug);
  if (!county) notFound();

  const path = countyPath(county);

  return (
    <>
      <PageHero
        kicker="On-site"
        title={county.title}
        lede={county.lede}
        crumbs={[{ name: county.name, path }]}
        after={<WorkflowTry />}
        cta={{ href: auditPath, label: auditCta }}
      />
      <article>
        <Container className="max-w-3xl py-14 sm:py-20">
          <h2 className="font-serif text-3xl tracking-tight">{county.onSiteTitle}</h2>
          <p className="mt-4 text-lg leading-relaxed text-quiet">{county.onSite}</p>
          <h2 className="mt-10 font-serif text-3xl tracking-tight">{county.workTitle}</h2>
          <p className="mt-4 text-lg leading-relaxed text-quiet">{county.work}</p>
          <h2 className="mt-12 font-serif text-3xl tracking-tight">Businesses we have helped</h2>
          {county.slug === "bucks-county-pa" ? (
            <p className="mt-4 text-lg leading-relaxed text-quiet">
              We helped Doan Distillery, Trolley Barn Public Market, and BCLE Furniture in Quakertown.
            </p>
          ) : null}
          <div className="mt-8">
            <CountyBusinesses />
          </div>
          <h2 className="mt-12 font-serif text-3xl tracking-tight">Published starting points</h2>
          <table className="mt-6 w-full text-left">
            <caption className="sr-only">Service starting prices</caption>
            <tbody>
              {services.map((service) => (
                <tr key={service.slug} className="border-t border-line">
                  <th scope="row" className="py-3 pr-3 text-sm font-medium">
                    <Link href={`/services#${service.slug}`} className="hover:text-oxblood">
                      {service.name}
                    </Link>
                  </th>
                  <td className="py-3 text-right font-serif text-lg">{service.priceLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-6 text-base leading-relaxed text-quiet">
            <Link href={cfoBrief.path} className="font-semibold text-oxblood underline underline-offset-4">
              Sending this to your CFO? Read the one-page brief.
            </Link>
          </p>
        </Container>
      </article>
      <AuditBand />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: county.name, path },
        ])}
      />
      <JsonLd data={countyServiceJsonLd(county.areaServed)} />
    </>
  );
}
