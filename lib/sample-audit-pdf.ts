import { sampleAudit } from "@/content/sample-audit";
import { publicContactLine } from "@/lib/booking";
import { type PdfBlock, renderPdf } from "@/lib/simple-pdf";

export function sampleAuditBlocks(): PdfBlock[] {
  const blocks: PdfBlock[] = [
    { kind: "title", text: sampleAudit.title },
    { kind: "body", text: publicContactLine() },
    { kind: "gap" },
    { kind: "body", text: `${sampleAudit.label}. ${sampleAudit.lede}` },
    { kind: "gap" },
    {
      kind: "body",
      text: `${sampleAudit.label}, not a quote. ${sampleAudit.business} is fictional.`,
    },
    { kind: "gap" },
    { kind: "heading", text: `Ranked list for ${sampleAudit.business}` },
  ];
  for (const item of sampleAudit.items) {
    blocks.push(
      { kind: "gap" },
      { kind: "heading", text: `${item.rank}. ${item.title}` },
      { kind: "body", text: item.tier },
      { kind: "body", text: item.observation },
      { kind: "body", text: `Recommendation. ${item.recommendation}` },
    );
  }
  blocks.push({ kind: "gap" }, { kind: "body", text: sampleAudit.close });
  return blocks;
}

export function sampleAuditPdf(): Uint8Array {
  return renderPdf(sampleAuditBlocks());
}
