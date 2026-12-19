import Link from "next/link";
import { Container, Kicker } from "@/components/ui";
import { cfoResults } from "@/content/cfo-brief";

const bcle = cfoResults.studies[0];
const fiberOptics = cfoResults.studies[1];
const fiberSchool = cfoResults.studies[2];

export function ResultsStrip() {
  return (
    <section id="results-so-far" className="scroll-mt-28 border-t border-line">
      <Container className="py-10 sm:py-12">
        <Kicker>Results so far</Kicker>
        <h2 className="mt-3 max-w-3xl font-serif text-3xl tracking-tight sm:text-4xl">
          Measured results from businesses we helped.
        </h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          <li className="border border-line p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-oxblood">
              {bcle.name}
            </p>
            <p className="mt-3 text-base leading-relaxed text-quiet">{cfoResults.sentence}</p>
            <p className="mt-4">
              <Link
                href={bcle.path}
                className="font-semibold text-oxblood underline underline-offset-4"
              >
                Read the {bcle.name} case study
              </Link>
            </p>
          </li>
          <li className="border border-line p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-oxblood">
              {fiberOptics.name} / {fiberSchool.name}
            </p>
            <p className="mt-3 text-base leading-relaxed text-quiet">{cfoResults.productivity}</p>
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              <Link
                href={fiberOptics.path}
                className="font-semibold text-oxblood underline underline-offset-4"
              >
                Read the {fiberOptics.name} case study
              </Link>
              <Link
                href={fiberSchool.path}
                className="font-semibold text-oxblood underline underline-offset-4"
              >
                Read the {fiberSchool.name} case study
              </Link>
            </p>
          </li>
        </ul>
      </Container>
    </section>
  );
}
