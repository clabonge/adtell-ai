import { ImageResponse } from "next/og";
import { OgCard } from "@/lib/og-card";
import { shareImageSize } from "@/lib/share-image";
import { defaultShareTitle, normalizeShareTitle, publishedShareTitles } from "@/lib/share-titles";

// Keyed only by published titles, so the cache is bounded by the page count.
const rendered = new Map<string, Promise<Uint8Array>>();
let renderQueue: Promise<unknown> = Promise.resolve();

function renderCard(title: string): Promise<Uint8Array> {
  const run = renderQueue.then(async () => {
    const response = new ImageResponse(<OgCard title={title} />, {
      width: shareImageSize.width,
      height: shareImageSize.height,
    });
    return new Uint8Array(await response.arrayBuffer());
  });
  renderQueue = run.catch(() => undefined);
  return run;
}

function shareCard(title: string): Promise<Uint8Array> {
  let card = rendered.get(title);
  if (!card) {
    card = renderCard(title);
    card.catch(() => rendered.delete(title));
    rendered.set(title, card);
  }
  return card;
}

export async function GET(request: Request) {
  const requested = normalizeShareTitle(new URL(request.url).searchParams.get("title") ?? "");
  const title = publishedShareTitles().has(requested) ? requested : defaultShareTitle;
  const png = await shareCard(title);
  return new Response(png.slice(), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400",
    },
  });
}
