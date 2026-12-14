import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { describe, it } from "node:test";
import { GET } from "../app/og/route";
import { documentTitle } from "../lib/seo";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function attackerTitle(nonce: string): string {
  return `${nonce} ${"share-card".repeat(12)}`.slice(0, 140);
}

function cpuMillis(): () => number {
  const start = process.cpuUsage();
  return () => {
    const used = process.cpuUsage(start);
    return (used.user + used.system) / 1000;
  };
}

async function shareImage(title: string) {
  const response = await GET(
    new Request(`https://adtell.ai/og?${new URLSearchParams({ title })}`),
  );
  const body = Buffer.from(await response.arrayBuffer());
  const type = response.headers.get("content-type") ?? "";
  const isPng =
    response.status === 200 &&
    type.toLowerCase().includes("image/png") &&
    body.length >= 24 &&
    body.subarray(0, 8).equals(PNG_SIGNATURE);
  return {
    isPng,
    digest: isPng ? createHash("sha256").update(body).digest("hex") : "",
  };
}

describe("share image rendering", { concurrency: 1 }, () => {
  it("does not rasterize a distinct card for every untrusted title", async () => {
    await shareImage(attackerTitle("warmup"));

    const singleDone = cpuMillis();
    await shareImage(attackerTitle("single"));
    const singleMs = singleDone();

    const titles = Array.from({ length: 6 }, (_, index) => attackerTitle(`burst-${index}`));
    const burstDone = cpuMillis();
    const rendered = await Promise.all(titles.map((title) => shareImage(title)));
    const burstMs = burstDone();

    const digests = new Set(rendered.filter((result) => result.isPng).map((result) => result.digest));
    assert.equal(digests.size <= 1, true, `untrusted titles produced ${digests.size} distinct images`);
    assert.equal(
      burstMs < singleMs * 2 + 20,
      true,
      `raster work scaled with untrusted titles: one title ${singleMs.toFixed(1)}ms cpu, six titles ${burstMs.toFixed(1)}ms cpu`,
    );
  });

  it("does not rasterize again for every repeat of a published share title", async () => {
    const title = documentTitle("Services and pricing", "/services");
    await shareImage(title);

    const firstDone = cpuMillis();
    await shareImage(title);
    const firstMs = firstDone();

    const extra = 8;
    const restDone = cpuMillis();
    for (let index = 0; index < extra; index += 1) {
      await shareImage(title);
    }
    const restMs = restDone();

    assert.equal(
      restMs < firstMs * 2 + 20,
      true,
      `repeated published title kept rasterizing: first ${firstMs.toFixed(1)}ms cpu, next ${extra} ${restMs.toFixed(1)}ms cpu`,
    );
  });
});
