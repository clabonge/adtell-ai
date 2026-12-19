import Link from "next/link";
import { BclePhoto, type BcleName } from "@/components/BclePhoto";
import { FurnitureOffer } from "@/components/FurnitureOffer";
import { ButtonLink, Container, Kicker } from "@/components/ui";
import {
  bcleAbout,
  bcleCaseStudy,
  bcleCaseStudyProcess,
  bcleDemoPhotos,
  bcleFinishedWork,
  bcleFurnitureGallery,
  bcleHomeGallery,
  bcleInstallWork,
  bcleProcess,
  bcleQuoteInset,
  bcleShop,
  type BcleShot,
} from "@/content/bcle";
import { bespokeQuoteDemo } from "@/content/bespokequote-demo";
import { bcleTurnaround } from "@/content/furniture-offer";
import { furnitureShop } from "@/content/industry-examples";
import { auditCta, auditPath } from "@/content/nav";

function FramedPhoto({
  name,
  alt,
  sizes,
}: {
  name: BcleName;
  alt: string;
  sizes: string;
}) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden bg-raise">
      <BclePhoto
        name={name}
        alt={alt}
        sizes={sizes}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
}

function CaseStudyLink({ recording = false }: { recording?: boolean }) {
  return (
    <div className="mt-6">
      <p className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
        <Link
          href={bcleCaseStudy.path}
          className="text-sm font-semibold text-oxblood underline decoration-oxblood/40 underline-offset-4"
        >
          Read the BCLE Furniture case study
        </Link>
        {recording ? (
          <Link
            href={bespokeQuoteDemo.path}
            className="text-sm font-semibold text-oxblood underline decoration-oxblood/40 underline-offset-4"
          >
            Watch the {bespokeQuoteDemo.duration}-second recording
          </Link>
        ) : null}
      </p>
      {recording ? (
        <p className="mt-2 text-sm leading-relaxed text-quiet">{bespokeQuoteDemo.sampleNote}</p>
      ) : null}
    </div>
  );
}

function DeliveredLead() {
  const phrase = "BespokeQuote.furniture";
  const text = furnitureShop.lead;
  const index = text.indexOf(phrase);
  if (index < 0) {
    return (
      <>
        {text}{" "}
        <a
          href={furnitureShop.href}
          className="font-semibold text-oxblood underline underline-offset-4"
        >
          {furnitureShop.host}
        </a>
      </>
    );
  }
  return (
    <>
      {text.slice(0, index)}
      <a
        href={furnitureShop.href}
        className="font-semibold text-oxblood underline underline-offset-4"
      >
        {phrase}
      </a>
      {text.slice(index + phrase.length)}
    </>
  );
}

function QuoteInset() {
  return (
    <figure className="max-w-[14rem]">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-oxblood">Approved quote</p>
      <BclePhoto
        name={bcleQuoteInset.name}
        alt={bcleQuoteInset.alt}
        sizes="(min-width: 1024px) 14rem, 70vw"
        className="mt-3 h-auto w-full border border-line"
      />
      <figcaption className="mt-3 text-sm leading-relaxed text-quiet">{bcleQuoteInset.caption}</figcaption>
    </figure>
  );
}

function ProcessStory({ steps }: { steps: readonly BcleShot[] }) {
  return (
    <div className="mt-10">
      <ol className="grid items-end gap-6 sm:grid-cols-2 lg:grid-cols-[minmax(0,14rem)_repeat(3,minmax(0,1fr))]">
        <li>
          <QuoteInset />
        </li>
        {steps.map((photo) => (
          <li key={photo.name}>
            <figure>
              <FramedPhoto
                name={photo.name}
                alt={photo.alt}
                sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw"
              />
              <figcaption className="mt-3 text-sm leading-relaxed text-quiet">{photo.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </div>
  );
}

function PhotoGallery({
  photos,
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw",
}: {
  photos: readonly BcleShot[];
  sizes?: string;
}) {
  return (
    <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {photos.map((photo) => (
        <li key={photo.name}>
          <figure>
            <FramedPhoto name={photo.name} alt={photo.alt} sizes={sizes} />
            <figcaption className="mt-3 text-sm leading-relaxed text-quiet">{photo.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

export function BcleShopStrip() {
  return (
    <section className="border-b border-line">
      <Container className="py-16 sm:py-24">
        <Kicker>{bcleShop.kicker}</Kicker>
        <h2 className="mt-4 max-w-3xl font-serif text-4xl tracking-tight sm:text-5xl">{bcleShop.heading}</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-quiet">
          <DeliveredLead />
        </p>
        <ProcessStory steps={bcleProcess} />
        <h3 className="mt-12 font-serif text-2xl tracking-tight">Finished work</h3>
        <PhotoGallery photos={bcleHomeGallery} />
        <CaseStudyLink recording />
      </Container>
    </section>
  );
}

export function BcleAboutPractice() {
  return (
    <section className="border-t border-line">
      <Container className="py-14 sm:py-20">
        <Kicker>{bcleAbout.kicker}</Kicker>
        <h2 className="mt-4 max-w-3xl font-serif text-4xl tracking-tight">{bcleAbout.heading}</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-quiet">{bcleAbout.lede}</p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bcleAbout.photos.map((photo) => (
            <li key={photo.name}>
              <figure>
                <FramedPhoto
                  name={photo.name}
                  alt={photo.alt}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                />
                <figcaption className="mt-3 text-sm leading-relaxed text-quiet">{photo.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <QuoteInset />
        </div>
        <CaseStudyLink />
      </Container>
    </section>
  );
}

export function BcleDelivery() {
  return (
    <section className="border-b border-line">
      <Container className="py-12 sm:py-16">
        <Kicker>{bcleShop.kicker}</Kicker>
        <h2 className="mt-4 max-w-3xl font-serif text-4xl tracking-tight sm:text-5xl">{furnitureShop.heading}</h2>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-quiet">
          <DeliveredLead />
        </p>
        <ProcessStory steps={bcleProcess} />
        <h3 className="mt-12 font-serif text-2xl tracking-tight">Finished work</h3>
        <PhotoGallery photos={bcleFurnitureGallery} />
        <ul className="mt-8 list-disc space-y-2 pl-5 text-base leading-relaxed text-quiet">
          {furnitureShop.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="mt-6 text-lg leading-relaxed text-quiet">{bcleTurnaround}</p>
        <p className="mt-6 text-lg leading-relaxed text-quiet">{furnitureShop.close}</p>
        <FurnitureOffer />
        <div className="mt-8">
          <ButtonLink href={auditPath}>{auditCta}</ButtonLink>
        </div>
        <CaseStudyLink />
      </Container>
    </section>
  );
}

export function BcleCaseStudyShots() {
  return (
    <section className="border-t border-line">
      <Container className="py-12 sm:py-16">
        <h2 className="font-serif text-3xl tracking-tight">From the shop to the install</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-quiet">
          We helped BCLE Furniture move a reviewed quote through cutting, finishing, and the finished rooms.
        </p>
        <ProcessStory steps={bcleCaseStudyProcess} />
        <h3 className="mt-12 font-serif text-2xl tracking-tight">Finished work</h3>
        <PhotoGallery photos={bcleFinishedWork} />
        <h3 className="mt-12 font-serif text-2xl tracking-tight">The installation</h3>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-quiet">
          These rooms are from the install that the quoting and inventory work supported.
        </p>
        <PhotoGallery photos={bcleInstallWork} />
        <p className="mt-8 text-lg leading-relaxed text-quiet">
          <a
            href={furnitureShop.href}
            className="font-semibold text-oxblood underline underline-offset-4"
          >
            {furnitureShop.host}
          </a>
        </p>
        <p className="mt-4 text-lg leading-relaxed text-quiet">
          <Link
            href={bespokeQuoteDemo.path}
            className="font-semibold text-oxblood underline underline-offset-4"
          >
            Watch the screen recording
          </Link>
        </p>
      </Container>
    </section>
  );
}

export function BcleDemoPhotos() {
  return (
    <div className="mt-10">
      <h2 className="font-serif text-3xl tracking-tight">The shop behind the recording</h2>
      <ul className="mt-6 grid gap-6 sm:grid-cols-3">
        {bcleDemoPhotos.map((photo) => (
          <li key={photo.name}>
            <figure>
              <FramedPhoto name={photo.name} alt={photo.alt} sizes="(min-width: 640px) 30vw, 100vw" />
              <figcaption className="mt-3 text-sm leading-relaxed text-quiet">{photo.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
