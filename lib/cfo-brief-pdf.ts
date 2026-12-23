import { cfoBrief, cfoBriefLede, cfoResults, withoutRetainer } from "@/content/cfo-brief";
import { briefContactLine } from "@/lib/booking";
import { site } from "@/content/site";
import { type PdfBlock, renderPdf } from "@/lib/simple-pdf";

export function cfoBriefBlocks(now = new Date()): PdfBlock[] {
  const blocks: PdfBlock[] = [
    { kind: "title", text: cfoBrief.title },
    { kind: "body", text: briefContactLine() },
    { kind: "gap" },
    { kind: "body", text: cfoBriefLede(now) },
    { kind: "gap" },
    { kind: "heading", text: "Published prices" },
  ];
  for (const price of cfoBrief.prices) {
    blocks.push({
      kind: "bullet",
      text: price.aside ? `${price.name}: ${price.price}. ${price.aside}.` : `${price.name}: ${price.price}`,
    });
  }
  for (const section of cfoBrief.sections) {
    blocks.push({ kind: "gap" }, { kind: "heading", text: section.title });
    if (section.title === withoutRetainer.title) {
      blocks.push({ kind: "body", text: withoutRetainer.note });
    } else {
      for (const point of section.points) {
        blocks.push({ kind: "bullet", text: point });
      }
    }
    if (section.title === "Results so far") {
      for (const study of cfoResults.studies) {
        blocks.push({
          kind: "bullet",
          text: `${study.name}: ${new URL(study.path, site.url).toString()}`,
        });
      }
    }
  }
  blocks.push(
    { kind: "gap" },
    {
      kind: "body",
      text: `How we handle access and client data: ${new URL("/security", site.url).toString()}`,
    },
  );
  blocks.push(
    { kind: "gap" },
    { kind: "body", text: "The final terms are set in each client's written agreement." },
  );
  return blocks;
}

export function cfoBriefPdf(now = new Date()): Uint8Array {
  return renderPdf(cfoBriefBlocks(now));
}
