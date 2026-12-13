"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { ButtonLink, Container, Kicker } from "@/components/ui";
import { sampleBaseline } from "@/content/sample-baseline";
import { auditCta, auditPath } from "@/content/nav";
import { FirstYearCost } from "@/components/FirstYearCost";
import {
  formatDollarRange,
  formatDollars,
  formatPayback,
  formatPaybackRange,
  illustrateTask,
  STARTER_HIGH,
  STARTER_LOW,
  type TaskIllustration,
} from "@/lib/illustration";

const noteId = "savings-illustration-note";

export function SavingsCalculator() {
  const hoursId = useId();
  const costId = useId();
  const shareId = useId();
  const [hours, setHours] = useState("");
  const [cost, setCost] = useState("");
  const [removed, setRemoved] = useState("");
  const [result, setResult] = useState<TaskIllustration | null>(null);
  const [attempted, setAttempted] = useState(false);
  const [shareInvalid, setShareInvalid] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    const shareText = removed.trim();
    const share = shareText === "" ? null : Number(shareText) / 100;
    if (share !== null && (!Number.isFinite(share) || share < 0 || share > 1)) {
      setShareInvalid(true);
      setResult(null);
      return;
    }
    setShareInvalid(false);
    setResult(illustrateTask(Number(hours), Number(cost), share));
  }

  const showError = attempted && result === null;

  return (
    <section id="savings-calculator" className="scroll-mt-28 border-t border-line">
      <Container className="py-16 sm:py-24">
        <Kicker>Illustration</Kicker>
        <h2 className="mt-4 max-w-3xl font-serif text-4xl tracking-tight sm:text-5xl">
          Savings and payback.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-quiet">
          Enter the hours a task takes each week and the loaded hourly cost. The figures below
          are an illustration of the annual cost, a 25% savings-share fee, and months to pay
          back a starter workflow at {formatDollarRange(STARTER_LOW, STARTER_HIGH)} or an
          implementation from $10,000. Not a client result.
        </p>
        <p id={noteId} className="mt-4 text-sm font-semibold uppercase tracking-[0.14em] text-oxblood">
          Illustration, not a promise.
        </p>
        <form
          onSubmit={onSubmit}
          className="mt-8 max-w-xl border border-line bg-ivory p-6 text-ink sm:p-8"
          aria-describedby={noteId}
        >
          <div>
            <label htmlFor={hoursId} className="text-sm font-semibold">
              Hours per week on the task
            </label>
            <input
              id={hoursId}
              name="hours"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={hours}
              onChange={(event) => setHours(event.target.value)}
              className="mt-2 min-h-11 w-full border border-line bg-ivory-deep px-3 text-base text-ink"
            />
          </div>
          <div className="mt-5">
            <label htmlFor={costId} className="text-sm font-semibold">
              Loaded hourly cost
            </label>
            <input
              id={costId}
              name="cost"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={cost}
              onChange={(event) => setCost(event.target.value)}
              className="mt-2 min-h-11 w-full border border-line bg-ivory-deep px-3 text-base text-ink"
            />
          </div>
          <div className="mt-5">
            <label htmlFor={shareId} className="text-sm font-semibold">
              Share of task time removed <span className="font-normal">(optional)</span>
            </label>
            <input
              id={shareId}
              name="removed"
              type="number"
              inputMode="decimal"
              min="0"
              max="100"
              step="any"
              value={removed}
              placeholder="Blank"
              onChange={(event) => setRemoved(event.target.value)}
              className="mt-2 min-h-11 w-full border border-line bg-ivory-deep px-3 text-base text-ink"
            />
          </div>
          <button
            type="submit"
            className="mt-6 inline-flex min-h-11 items-center justify-center bg-void px-5 text-sm font-semibold text-ivory hover:bg-raise"
          >
            Calculate
          </button>
          <div className="mt-4" aria-live="polite" aria-atomic="true">
          {showError ? (
            <p role="alert" className="text-sm text-oxblood-ink">
              {shareInvalid
                ? "Enter a share from 0 to 100, or leave it blank."
                : "Enter hours per week and a loaded hourly cost greater than zero."}
            </p>
          ) : null}
          {result ? (
            <dl className="grid gap-4 border-t border-line pt-6">
              <div>
                <dt className="text-sm font-semibold">Annual cost</dt>
                <dd className="mt-1 font-serif text-3xl tracking-tight">{formatDollars(result.annualCost)}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold">Illustrative 25% savings-share fee</dt>
                <dd className="mt-1 font-serif text-3xl tracking-tight">{formatDollars(result.fee)}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold">
                  Illustrative months to pay back a starter workflow at{" "}
                  {formatDollarRange(STARTER_LOW, STARTER_HIGH)}
                </dt>
                <dd className="mt-1 font-serif text-3xl tracking-tight">
                  {result.starterPaybackMonths === null
                    ? "No payback"
                    : formatPaybackRange(
                        result.starterPaybackMonths.low,
                        result.starterPaybackMonths.high,
                      )}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold">
                  Illustrative months to pay back an implementation from $10,000
                </dt>
                <dd className="mt-1 font-serif text-3xl tracking-tight">
                  {result.paybackMonths === null ? "No payback" : formatPayback(result.paybackMonths)}
                </dd>
              </div>
            </dl>
          ) : null}
          </div>
        </form>
        <h3 className="mt-12 max-w-3xl font-serif text-3xl tracking-tight">First-year total</h3>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-quiet">
          Add the published build, the optional published retainer, and a tool subscription you
          enter. Payback is the build price divided by the monthly saving minus the monthly retainer
          and the monthly tool cost. Leave the share of task time removed blank to illustrate the
          whole task. Enter that share to use that portion as the saving.
        </p>
        <FirstYearCost />
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-quiet">
          This treats the annual cost of the task as the measured savings. The fee is 25% of that
          amount. Payback is how many months of that amount cover a starter workflow at{" "}
          {formatDollarRange(STARTER_LOW, STARTER_HIGH)} or an implementation from $10,000.
          Illustration only, not a client result.
          The baseline, the savings, and the price are set in writing after the audit.{" "}
          <Link
            href={sampleBaseline.path}
            className="font-semibold text-oxblood underline underline-offset-4"
          >
            {sampleBaseline.linkLabel}
          </Link>
          . {sampleBaseline.fictionalLabel}
        </p>
        <p className="mt-8">
          <ButtonLink href={auditPath}>{auditCta}</ButtonLink>
        </p>
      </Container>
    </section>
  );
}
