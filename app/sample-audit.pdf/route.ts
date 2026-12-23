import { sampleAuditPdf } from "@/lib/sample-audit-pdf";

export function GET() {
  const body = sampleAuditPdf();
  return new Response(Buffer.from(body), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="adtell-sample-audit.pdf"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
