"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ButtonLink, Container, Kicker } from "@/components/ui";
import { sampleBaseline } from "@/content/sample-baseline";
import { auditCta, auditPath } from "@/content/nav";
import {
  formatDollarRange,
  formatDollars,
  formatPayback,
  formatPaybackRange,
  illustrateFirstYear,
  illustrateTask,
  illustrationOnlyLabel,
  paybackFallback,
  RETAINER_MONTHLY,
  STARTER_HIGH,
  STARTER_LOW,
} from "@/lib/illustration";

const noteId = "savings-illustration-note";

function optionalAmount(value: string): number | null {
  if (value.trim() === "") return 0;
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return amount;
}

export function SavingsCalculator({
  includeSavingsShare = true,
  framed = true,
}: {
  includeSavingsShare?: boolean;
  framed?: boolean;
}) {
  const hoursId = useId();
  const costId = useId();
  const shareId = useId();
  const savingId = useId();
  const retainerId = useId();
  const toolsId = useId();
  const [hours, setHours] = useState("");
  const [cost, setCost] = useState("");
  const [removed, setRemoved] = useState("");
  const [saving, setSaving] = useState("");
  const [includeRetainer, setIncludeRetainer] = useState(false);
  const [tools, setTools] = useState("");

  const hoursText = hours.trim();
  const costText = cost.trim();
  const shareText = removed.trim();
  const savingText = saving.trim();
  const hoursStarted = hoursText !== "" || costText !== "" || shareText !== "";
  const share = shareText === "" ? null : Number(shareText) / 100;
  const shareInvalid =
    share !== null && (!Number.isFinite(share) || share < 0 || share > 1);
  const task =
    hoursText !== "" && costText !== "" && !shareInvalid
      ? illustrateTask(Number(hoursText), Number(costText), share)
      : null;
  const hoursIncomplete = hoursStarted && task === null && !shareInvalid;
  const monthlyTools = optionalAmount(tools);
  const enteredSaving = savingText === "" ? null : optionalAmount(savingText);
  const monthlyInvalid = monthlyTools === null || (savingText !== "" && enteredSaving === null);
  const monthlySaving =
    enteredSaving !== null ? enteredSaving : task ? task.monthlySaving : 0;
  const firstYear =
    monthlyInvalid || monthlyTools === null
      ? null
      : illustrateFirstYear(includeRetainer, monthlyTools, monthlySaving);

  const lede = includeSavingsShare
    ? `Enter the hours a task takes each week and the loaded hourly cost. The monthly saving from those figures flows into the first-year total and payback. You can also enter a monthly saving directly. The figures below are an illustration of the annual cost, a 25% savings-share fee, first-year cost, and months to pay back a starter workflow at ${formatDollarRange(STARTER_LOW, STARTER_HIGH)} or an implementation from $10,000. Not a client result.`
    : `Enter the hours a task takes each week and the loaded hourly cost. The monthly saving from those figures flows into the first-year total and payback. You can also enter a monthly saving directly. The figures below are an illustration of the annual cost, first-year cost, and months to pay back a starter workflow at ${formatDollarRange(STARTER_LOW, STARTER_HIGH)} or an implementation from $10,000. Not a client result.`;
  const close = includeSavingsShare
    ? "This treats the annual cost of the task as the measured savings unless you enter a monthly saving. The fee is 25% of the illustrated annual saving. Payback is the build price divided by the monthly saving minus the monthly retainer and the monthly tool cost. Illustration only, not a client result. The baseline, the savings, and the price are set in writing after the audit."
    : "This treats the annual cost of the task as the measured savings unless you enter a monthly saving. Payback is the build price divided by the monthly saving minus the monthly retainer and the monthly tool cost. Illustration only, not a client result. The baseline, the savings, and the price are set in writing after the audit.";

  const worksheet = (
    <>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-quiet">{lede}</p>
        <p id={noteId} className="mt-4 text-sm font-semibold uppercase tracking-[0.14em] text-oxblood">
          Illustration, not a promise.
        </p>
        <form
          id="first-year-cost"
          className="mt-8 max-w-xl border border-line bg-ivory p-6 text-ink sm:p-8"
          aria-describedby={noteId}
          onSubmit={(event) => event.preventDefault()}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-oxblood-ink">
            {illustrationOnlyLabel}
          </p>
          <div className="mt-6">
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
          <div className="mt-5">
            <label htmlFor={savingId} className="text-sm font-semibold">
              Monthly saving <span className="font-normal">(optional if you entered hours)</span>
            </label>
            <input
              id={savingId}
              name="saving"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={saving}
              placeholder={
                task ? formatDollars(task.monthlySaving) : "Leave blank to use the hours above"
              }
              onChange={(event) => setSaving(event.target.value)}
              className="mt-2 min-h-11 w-full border border-line bg-ivory-deep px-3 text-base text-ink"
            />
            <p className="mt-2 text-sm leading-relaxed text-quiet-ink">
              Leave this blank to use the monthly saving from the hours and loaded rate. Enter a
              monthly saving to use that figure instead.
            </p>
          </div>
          <div className="mt-6">
            <p className="text-sm font-semibold">Starter workflow</p>
            <p className="mt-1 font-serif text-3xl tracking-tight">
              {formatDollarRange(STARTER_LOW, STARTER_HIGH)}
            </p>
          </div>
          <div className="mt-5">
            <p className="text-sm font-semibold">Implementation</p>
            <p className="mt-1 font-serif text-3xl tracking-tight">From $10,000</p>
          </div>
          <div className="mt-5">
            <label htmlFor={retainerId} className="flex items-start gap-3 text-sm font-semibold">
              <input
                id={retainerId}
                name="includeRetainer"
                type="checkbox"
                checked={includeRetainer}
                onChange={(event) => setIncludeRetainer(event.target.checked)}
                className="mt-1 h-4 w-4"
              />
              <span>
                Include the optional retainer at the published price, from $
                {RETAINER_MONTHLY.toLocaleString("en-US")} a month
              </span>
            </label>
          </div>
          <div className="mt-5">
            <label htmlFor={toolsId} className="text-sm font-semibold">
              Monthly tool subscription you pay
            </label>
            <input
              id={toolsId}
              name="tools"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={tools}
              placeholder="Blank, or a hypothetical amount"
              onChange={(event) => setTools(event.target.value)}
              className="mt-2 min-h-11 w-full border border-line bg-ivory-deep px-3 text-base text-ink"
            />
          </div>
          <div className="mt-4" aria-live="polite" aria-atomic="true">
            {shareInvalid ? (
              <p role="alert" className="text-sm text-oxblood-ink">
                Enter a share from 0 to 100, or leave it blank.
              </p>
            ) : null}
            {hoursIncomplete ? (
              <p role="alert" className="text-sm text-oxblood-ink">
                Enter hours per week and a loaded hourly cost greater than zero.
              </p>
            ) : null}
            {monthlyInvalid ? (
              <p role="alert" className="text-sm text-oxblood-ink">
                Enter a tool amount and a monthly saving of zero or more, or leave either blank.
              </p>
            ) : null}
            {task ? (
              <dl className="mt-6 grid gap-4 border-t border-line pt-6">
                <div>
                  <dt className="text-sm font-semibold">Annual cost</dt>
                  <dd className="mt-1 font-serif text-3xl tracking-tight">
                    {formatDollars(task.annualCost)}
                  </dd>
                </div>
                {includeSavingsShare ? (
                  <div>
                    <dt className="text-sm font-semibold">Illustrative 25% savings-share fee</dt>
                    <dd className="mt-1 font-serif text-3xl tracking-tight">{formatDollars(task.fee)}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-sm font-semibold">Monthly saving from those hours</dt>
                  <dd className="mt-1 font-serif text-3xl tracking-tight">
                    {formatDollars(task.monthlySaving)}
                  </dd>
                </div>
              </dl>
            ) : null}
            {firstYear ? (
              <dl className="mt-6 grid gap-4 border-t border-line pt-6">
                <div>
                  <dt className="text-sm font-semibold">Monthly saving used for payback</dt>
                  <dd className="mt-1 font-serif text-3xl tracking-tight">
                    {monthlySaving > 0 ? formatDollars(monthlySaving) : "Enter a monthly saving"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold">Optional retainer for the year</dt>
                  <dd className="mt-1 font-serif text-3xl tracking-tight">
                    {formatDollars(firstYear.retainerYear)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold">Tool subscriptions for the year</dt>
                  <dd className="mt-1 font-serif text-3xl tracking-tight">
                    {formatDollars(firstYear.toolsYear)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold">First-year total, starter workflow</dt>
                  <dd className="mt-1 font-serif text-3xl tracking-tight">
                    {formatDollarRange(firstYear.starterFirstYearLow, firstYear.starterFirstYearHigh)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold">Illustrative payback, starter workflow</dt>
                  <dd className="mt-1 font-serif text-3xl tracking-tight">
                    {firstYear.starterPaybackMonths === null
                      ? paybackFallback(monthlySaving)
                      : formatPaybackRange(
                          firstYear.starterPaybackMonths.low,
                          firstYear.starterPaybackMonths.high,
                        )}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold">First-year total, implementation</dt>
                  <dd className="mt-1 font-serif text-3xl tracking-tight">
                    {formatDollars(firstYear.firstYearTotal)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold">Illustrative payback, implementation</dt>
                  <dd className="mt-1 font-serif text-3xl tracking-tight">
                    {firstYear.paybackMonths === null
                      ? paybackFallback(monthlySaving)
                      : formatPayback(firstYear.paybackMonths)}
                  </dd>
                </div>
              </dl>
            ) : null}
          </div>
        </form>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-quiet">
          {close}{" "}
          <Link
            href={sampleBaseline.path}
            className="font-semibold text-oxblood underline underline-offset-4"
          >
            {sampleBaseline.linkLabel}
          </Link>
          . {sampleBaseline.fictionalLabel}
        </p>
        {framed ? (
          <p className="mt-8">
            <ButtonLink href={auditPath}>{auditCta}</ButtonLink>
          </p>
        ) : null}
    </>
  );

  if (!framed) return worksheet;

  return (
    <section id="savings-calculator" className="scroll-mt-28 border-t border-line">
      <Container className="py-16 sm:py-24">
        <Kicker>Illustration</Kicker>
        <h2 className="mt-4 max-w-3xl font-serif text-4xl tracking-tight sm:text-5xl">
          Savings and payback.
        </h2>
        {worksheet}
      </Container>
    </section>
  );
}
