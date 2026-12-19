/**
 * BCLE Furniture is the example client. BespokeQuote.furniture is the
 * quoting and inventory system Adtell.ai delivered. No prices or results.
 */
import type { BcleName } from "@/components/BclePhoto";

export type BcleShot = {
  name: BcleName;
  alt: string;
  caption: string;
};

export const deliveredLead =
  "Adtell.ai delivered BespokeQuote.furniture to BCLE Furniture to automate their quoting and inventory management.";

export const bcleCaseStudy = {
  slug: "bcle-furniture-bespokequote",
  path: "/case-studies/bcle-furniture-bespokequote",
} as const;

export const bcleQuoteInset = {
  name: "bespokequote-dashboard",
  alt: "BespokeQuote.furniture dashboard with a project package, quote lines, and order actions",
  caption: "A reviewed quote in BespokeQuote.furniture",
} as const satisfies BcleShot;

const cncStep = {
  name: "bcle-selexx-cnc",
  alt: "A CNC machine with a wood panel on the bed at BCLE Furniture",
  caption: "CNC cutting",
} as const satisfies BcleShot;

const finishStep = {
  name: "bcle-burkle-finishing-line",
  alt: "The finishing line at BCLE Furniture, with panels on the infeed rollers",
  caption: "Finishing line",
} as const satisfies BcleShot;

export const bcleProcess = [
  cncStep,
  finishStep,
  {
    name: "bcle-reception-desk-curved-05",
    alt: "Curved wood-veneer reception desk with a white top in an open office lobby",
    caption: "Finished install",
  },
] as const satisfies readonly BcleShot[];

export const bcleCaseStudyProcess = [
  cncStep,
  finishStep,
  {
    name: "bcle-inventory-project-conference-room-03",
    alt: "Light-wood conference table beside floor-to-ceiling city windows",
    caption: "Finished install",
  },
] as const satisfies readonly BcleShot[];

export const bcleHero = {
  name: "bcle-reception-desk-walnut-white-01",
  alt: "Walnut waterfall reception desk with a white transaction counter in an open office",
  caption: "Walnut reception desk with a white transaction counter, built by BCLE Furniture",
} as const satisfies BcleShot;

export const bcleIndexPhoto = {
  name: "bcle-reception-desk-curved-05",
  alt: "Curved wood-veneer reception desk with a white top in an open office lobby",
  caption: "A reception desk built by BCLE Furniture",
} as const satisfies BcleShot;

export const bcleHomeGallery = [
  {
    name: "bcle-conference-table-walnut-06",
    alt: "Walnut conference table with flush power ports in a wood-paneled meeting room",
    caption: "Walnut conference table",
  },
  {
    name: "bcle-credenza-wood-01",
    alt: "Long wood-veneer credenza with flush doors along an office wall",
    caption: "Wood-veneer credenza",
  },
  {
    name: "bcle-lockers-wood-end-panel-01",
    alt: "Bank of white employee lockers framed by a walnut end panel and top",
    caption: "Lockers with a walnut end panel",
  },
] as const satisfies readonly BcleShot[];

export const bcleFinishedWork = [
  {
    name: "bcle-reception-desk-walnut-white-01",
    alt: "Walnut waterfall reception desk with a white transaction counter in an open office",
    caption: "Walnut reception desk",
  },
  {
    name: "bcle-reception-desk-reclaimed-wood-02",
    alt: "Reception desk wrapped in mixed-tone reclaimed wood planks with black metal edges",
    caption: "Reclaimed-wood reception desk",
  },
  {
    name: "bcle-reception-desk-two-tone-03",
    alt: "Two-tone reception desk with a pale front panel and black top beside a brick column",
    caption: "Two-tone reception desk",
  },
  {
    name: "bcle-reception-desk-wood-panel-wall-04",
    alt: "Dark reception desk in front of a staggered wood veneer feature wall",
    caption: "Reception desk and wood-panel wall",
  },
  {
    name: "bcle-boardroom-table-library-01",
    alt: "High-gloss wood boardroom table running alongside built-in bookshelves",
    caption: "Boardroom table beside library shelving",
  },
  {
    name: "bcle-conference-table-inlaid-03",
    alt: "Conference table with a dark inlaid center and light wood border surrounded by green leather chairs",
    caption: "Conference table with an inlaid top",
  },
  {
    name: "bcle-live-edge-walnut-table-04",
    alt: "Live-edge walnut slab table on black steel legs",
    caption: "Live-edge walnut table",
  },
  {
    name: "bcle-round-conference-table-inlay-05",
    alt: "Large round light-wood conference table with a dark inlaid ring",
    caption: "Round conference table",
  },
  {
    name: "bcle-conference-table-walnut-06",
    alt: "Walnut conference table with flush power ports in a wood-paneled meeting room",
    caption: "Walnut conference table",
  },
  {
    name: "bcle-credenza-wood-01",
    alt: "Long wood-veneer credenza with flush doors along an office wall",
    caption: "Wood-veneer credenza",
  },
  {
    name: "bcle-media-wall-cabinetry-02",
    alt: "Glass-front wood display cabinet and low media credenza around a wall-mounted TV",
    caption: "Media wall cabinetry",
  },
  {
    name: "bcle-workstations-walnut-white-04",
    alt: "Walnut and white workstation cluster in an open office",
    caption: "Walnut and white workstations",
  },
  {
    name: "bcle-lockers-wood-end-panel-01",
    alt: "Bank of white employee lockers framed by a walnut end panel and top",
    caption: "Lockers with a walnut end panel",
  },
  {
    name: "bcle-detail-burl-desktop-03",
    alt: "Executive desk top in bookmatched burl wood veneer",
    caption: "Bookmatched burl desk top",
  },
  {
    name: "bcle-detail-curved-desk-inlay-02",
    alt: "Curved walnut executive desk with a light inlay line along the edge",
    caption: "Curved desk with an inlay line",
  },
  {
    name: "bcle-detail-veneer-power-module-01",
    alt: "Close-up of a pop-up power module set into bookmatched figured wood veneer",
    caption: "Power module in figured veneer",
  },
  {
    name: "bcle-bespoke-curved-banquette-02",
    alt: "Curving purple upholstered banquette with a wood ledge",
    caption: "Curved banquette with a wood ledge",
  },
] as const satisfies readonly BcleShot[];

export const bcleFurnitureGallery = [
  bcleFinishedWork[0],
  bcleFinishedWork[1],
  bcleFinishedWork[4],
  bcleFinishedWork[6],
  bcleFinishedWork[9],
  bcleFinishedWork[12],
  bcleFinishedWork[13],
  bcleFinishedWork[11],
] as const satisfies readonly BcleShot[];

export const bcleInstallWork = [
  {
    name: "bcle-inventory-project-boardroom-01",
    alt: "Long light-wood boardroom table with flush power modules and twin wall displays",
    caption: "Boardroom table with flush power",
  },
  {
    name: "bcle-inventory-project-boardroom-long-02",
    alt: "End-on view of a very long light-wood boardroom table with black chairs",
    caption: "Long boardroom table",
  },
  {
    name: "bcle-inventory-project-conference-room-03",
    alt: "Light-wood conference table beside floor-to-ceiling city windows",
    caption: "Conference table by the windows",
  },
  {
    name: "bcle-inventory-project-pantry-island-04",
    alt: "Office pantry with a white island, stools and light wood cabinetry",
    caption: "Pantry island and wood cabinetry",
  },
  {
    name: "bcle-inventory-project-round-meeting-table-05",
    alt: "Round light-wood meeting table beside windows with a city view",
    caption: "Round meeting table",
  },
  {
    name: "bcle-inventory-project-curved-desk-06",
    alt: "Curved light-oak desk return with matching built-in storage",
    caption: "Curved desk return",
  },
  {
    name: "bcle-inventory-project-walnut-shelving-07",
    alt: "Open walnut shelving unit with slim frame beside a window",
    caption: "Walnut shelving",
  },
  {
    name: "bcle-inventory-project-live-edge-table-08",
    alt: "Close-up of a live-edge wood slab table top",
    caption: "Live-edge table top",
  },
  {
    name: "bcle-inventory-project-cafe-tables-09",
    alt: "Office cafe with long wood tables, pendant lights and a blue tile wall",
    caption: "Cafe tables",
  },
  {
    name: "bcle-inventory-project-huddle-room-10",
    alt: "Small huddle room with a round table, teal chairs and a wood credenza",
    caption: "Huddle room",
  },
] as const satisfies readonly BcleShot[];

export const bcleDemoPhotos = [
  cncStep,
  finishStep,
  {
    name: "bcle-reception-desk-walnut-white-01",
    alt: "Walnut waterfall reception desk with a white transaction counter in an open office",
    caption: "A finished reception desk",
  },
] as const satisfies readonly BcleShot[];

export const bcleShop = {
  kicker: "BespokeQuote.furniture",
  heading: "Delivered for BCLE Furniture",
  lede: deliveredLead,
};

export const bcleAbout = {
  photo: {
    name: "bcle-shop-floor",
    alt: "The shop floor at BCLE Furniture, with stacked panels and machines",
    caption: "The shop floor at BCLE Furniture",
  } as const satisfies BcleShot,
  kicker: "Where the practice started",
  heading: "Inside BCLE Furniture",
  lede: "We delivered BespokeQuote.furniture for BCLE Furniture. That's where our practice started.",
  photos: [
    {
      name: "bcle-thermwood-cnc",
      alt: "A Thermwood CNC router on the shop floor at BCLE Furniture",
      caption: "CNC cutting",
    },
    finishStep,
    {
      name: "bcle-reception-desk-curved-05",
      alt: "Curved wood-veneer reception desk with a white top in an open office lobby",
      caption: "A finished reception desk",
    },
  ] as const satisfies readonly BcleShot[],
};
