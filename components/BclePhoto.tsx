import { getImageProps } from "next/image";
import { preload } from "react-dom";
import type { CSSProperties } from "react";

const shots = {
  "bcle-burkle-finishing-line": { dir: "bcle", width: 1600, height: 1200 },
  "bcle-burkle-operator": { dir: "bcle", width: 1600, height: 1200 },
  "bcle-burkle-operator-racks": { dir: "bcle", width: 1600, height: 1200 },
  "bcle-cnc-cut-cabinet": { dir: "bcle", width: 1200, height: 1600 },
  "bcle-cnc-vacuum-lift": { dir: "bcle", width: 1200, height: 1600 },
  "bcle-selexx-cnc": { dir: "bcle", width: 1600, height: 1200 },
  "bcle-shop-floor": { dir: "bcle", width: 1600, height: 1200 },
  "bcle-thermwood-cnc": { dir: "bcle", width: 1200, height: 1600 },
  "bcle-bespoke-bar-reclaimed-01": { dir: "bcle/products", width: 1800, height: 1350 },
  "bcle-bespoke-curved-banquette-02": { dir: "bcle/products", width: 1062, height: 566 },
  "bcle-boardroom-table-library-01": { dir: "bcle/products", width: 1800, height: 1350 },
  "bcle-conference-table-inlaid-03": { dir: "bcle/products", width: 1800, height: 1350 },
  "bcle-conference-table-live-edge-02": { dir: "bcle/products", width: 640, height: 480 },
  "bcle-conference-table-walnut-06": { dir: "bcle/products", width: 1800, height: 1350 },
  "bcle-credenza-wood-01": { dir: "bcle/products", width: 1800, height: 1350 },
  "bcle-detail-burl-desktop-03": { dir: "bcle/products", width: 1800, height: 1350 },
  "bcle-detail-curved-desk-inlay-02": { dir: "bcle/products", width: 1800, height: 1350 },
  "bcle-detail-veneer-power-module-01": { dir: "bcle/products", width: 1800, height: 1351 },
  "bcle-inventory-project-boardroom-01": { dir: "bcle/products", width: 1800, height: 1200 },
  "bcle-inventory-project-boardroom-long-02": { dir: "bcle/products", width: 1800, height: 1286 },
  "bcle-inventory-project-cafe-tables-09": { dir: "bcle/products", width: 1800, height: 1286 },
  "bcle-inventory-project-conference-room-03": { dir: "bcle/products", width: 1800, height: 1200 },
  "bcle-inventory-project-curved-desk-06": { dir: "bcle/products", width: 1800, height: 1200 },
  "bcle-inventory-project-huddle-room-10": { dir: "bcle/products", width: 1800, height: 1200 },
  "bcle-inventory-project-live-edge-table-08": { dir: "bcle/products", width: 1800, height: 1200 },
  "bcle-inventory-project-pantry-island-04": { dir: "bcle/products", width: 1800, height: 1200 },
  "bcle-inventory-project-round-meeting-table-05": { dir: "bcle/products", width: 1800, height: 1200 },
  "bcle-inventory-project-walnut-shelving-07": { dir: "bcle/products", width: 1200, height: 1800 },
  "bcle-live-edge-walnut-table-04": { dir: "bcle/products", width: 1800, height: 1800 },
  "bcle-lockers-full-wall-02": { dir: "bcle/products", width: 832, height: 607 },
  "bcle-lockers-wood-end-panel-01": { dir: "bcle/products", width: 640, height: 480 },
  "bcle-media-wall-cabinetry-02": { dir: "bcle/products", width: 1600, height: 1200 },
  "bcle-reception-desk-curved-05": { dir: "bcle/products", width: 1800, height: 1350 },
  "bcle-reception-desk-reclaimed-wood-02": { dir: "bcle/products", width: 1800, height: 1342 },
  "bcle-reception-desk-two-tone-03": { dir: "bcle/products", width: 1800, height: 1350 },
  "bcle-reception-desk-walnut-white-01": { dir: "bcle/products", width: 1800, height: 1350 },
  "bcle-reception-desk-wood-panel-wall-04": { dir: "bcle/products", width: 1800, height: 1192 },
  "bcle-retail-bank-teller-line-01": { dir: "bcle/products", width: 1280, height: 960 },
  "bcle-round-conference-table-inlay-05": { dir: "bcle/products", width: 1800, height: 1350 },
  "bcle-workstation-run-03": { dir: "bcle/products", width: 1008, height: 756 },
  "bcle-workstations-walnut-white-04": { dir: "bcle/products", width: 1800, height: 1200 },
  "bespokequote-dashboard": { dir: "bespokequote", width: 1400, height: 766 },
  "bespokequote-home": { dir: "bespokequote", width: 1600, height: 1000 },
  "bespokequote-how-it-works": { dir: "bespokequote", width: 1600, height: 1000 },
} as const;

export type BcleName = keyof typeof shots;

export function BclePhoto({
  name,
  alt,
  sizes,
  priority = false,
  className,
  style,
}: {
  name: BcleName;
  alt: string;
  sizes: string;
  /** Above-the-fold only. Everything else stays lazy. */
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const shot = shots[name];
  const shared = { alt, width: shot.width, height: shot.height, sizes };
  const { props: webp } = getImageProps({
    ...shared,
    src: `/images/${shot.dir}/${name}.webp`,
  });
  const { props: jpg } = getImageProps({
    ...shared,
    src: `/images/${shot.dir}/${name}.jpg`,
    priority,
    loading: priority ? "eager" : "lazy",
    fetchPriority: priority ? "high" : "auto",
    className,
    style,
  });

  if (priority && webp.srcSet) {
    preload(webp.src, {
      as: "image",
      imageSrcSet: webp.srcSet,
      imageSizes: webp.sizes,
      fetchPriority: "high",
    });
  }

  return (
    <picture>
      <source type="image/webp" srcSet={webp.srcSet} sizes={webp.sizes} />
      <img {...jpg} alt={alt} />
    </picture>
  );
}
