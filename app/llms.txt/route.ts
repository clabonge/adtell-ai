import { savingsShare, services } from "@/content/services";
import { site } from "@/content/site";

export function GET() {
  const lines = [
    `# ${site.name}`,
    "",
    site.tagline,
    "",
    "## Services and published prices",
    ...services.map((service) => {
      const aside = service.priceAside ? ` (${service.priceAside})` : "";
      return `- ${service.name}: ${service.priceLabel}${aside}`;
    }),
    "",
    savingsShare.title,
    "On work where the cost can be counted, you can pay 25% of the measured savings and keep the other 75%.",
    "",
    `Free audit: ${new URL("/contact", site.url).toString()}`,
    `Email: ${site.email}`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
