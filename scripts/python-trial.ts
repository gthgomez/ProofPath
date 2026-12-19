// Offline facilitator tool. No app telemetry, participant text or network access.
import { randomBytes, randomInt } from "node:crypto";
import { readFileSync } from "node:fs";
import { z } from "zod";

const columns = ["id", "arm", "consent", "start", "first", "seconds", "intro", "transfer", "repair", "day7", "visit"] as const;
const header = columns.join(",");
const outcome = z.enum(["solo", "help", "fail", "skip"]);
const observation = z.object({
  id: z.string().regex(/^[a-f0-9]{12}$/),
  arm: z.enum(["baseline", "candidate"]),
  consent: z.literal("yes"),
  start: z.iso.date(),
  first: outcome,
  seconds: z.string().regex(/^[1-9]\d{0,2}$|^$/),
  intro: outcome,
  transfer: outcome,
  repair: outcome,
  day7: z.union([outcome.exclude(["skip"]), z.literal("")]),
  visit: z.union([z.iso.date(), z.literal("")])
});
type Row = z.infer<typeof observation>;

export function newRoster(pairs: number): string {
  if (!Number.isInteger(pairs) || pairs < 1 || pairs > 1000) throw new Error("Choose 1–1000 pairs.");
  const lines = [header];
  for (let i = 0; i < pairs; i++) {
    const arms = ["baseline", "candidate"];
    if (randomInt(2)) arms.reverse();
    for (const arm of arms) lines.push([randomBytes(6).toString("hex"), arm, ...Array(columns.length - 2).fill("")].join(","));
  }
  return lines.join("\n");
}

function readRoster(csv: string, asOf: string) {
  if (!z.iso.date().safeParse(asOf).success) throw new Error("Supply the observation cutoff as YYYY-MM-DD.");
  const [heading, ...lines] = csv.trimEnd().split(/\r?\n/);
  if (heading !== header) throw new Error("Use the original roster header.");
  const seen = new Set<string>();
  const rows: Row[] = [];
  for (const [index, line] of lines.entries()) {
    const fields = line.split(",");
    const error = (reason: string) => new Error(`Roster line ${index + 2} • ${reason}`);
    if (fields.length !== columns.length) throw error("Wrong number of columns.");
    const parsed = observation.pick({ id: true, arm: true }).safeParse({ id: fields[0], arm: fields[1] });
    if (!parsed.success || seen.has(fields[0])) throw error("Check ID, duplicate or arm.");
    seen.add(fields[0]);
    if (fields.slice(2).every(value => !value)) continue; // unassigned slot
    const result = observation.safeParse(Object.fromEntries(columns.map((name, i) => [name, fields[i]])));
    if (!result.success) throw error("Check " + result.error.issues.map(item => item.path[0]).join(", "));
    const row = result.data;
    if (row.start > asOf) throw error("Future session.");
    if ((row.first === "solo" || row.first === "help") !== Boolean(row.seconds) || Number(row.seconds) > 300)
      throw error("Only successful first runs need time, from 1 to 300 seconds.");
    if (Boolean(row.day7) !== Boolean(row.visit) || (row.visit && (elapsed(row, row.visit) !== 7 || row.visit > asOf)))
      throw error("A follow-up needs a result and a day-seven date on or before the cutoff.");
    rows.push(row);
  }
  return rows;
}

function elapsed(row: Row, asOf: string) {
  return (Date.parse(asOf) - Date.parse(row.start)) / 86_400_000;
}

function rate(rows: Row[], key: "first" | "intro" | "transfer" | "repair" | "day7", target: number) {
  const solo = rows.filter(row => row[key] === "solo").length;
  const helped = rows.filter(row => row[key] === "help").length;
  const successes = key === "first" ? solo + helped : solo;
  const total = rows.length;
  return {
    successes, total, helped,
    skipped: rows.filter(row => row[key] === "skip").length,
    fraction: total ? successes / total : null,
    target, meets: total ? successes / total >= target : null
  };
}

function summarize(rows: Row[], asOf: string) {
  const observed = rows.filter(row => row.day7);
  // Include a same-day return immediately. A missing day-seven visit becomes
  // a missed visit only once that calendar day has ended.
  const closed = rows.filter(row => row.day7 || elapsed(row, asOf) > 7);
  const times = rows.filter(row => row.seconds).map(row => Number(row.seconds)).sort((a,b) => a-b);
  const middle = Math.floor(times.length / 2);
  const median = times.length ? (times[middle] + times[Math.floor((times.length-1)/2)]) / 2 : null;
  return {
    started: rows.length,
    firstRun: rate(rows, "first", .95),
    successfulRunSeconds: { measured: times.length, median, under180: median === null ? null : median < 180 },
    independentIntroduction: rate(rows, "intro", .85),
    unfamiliarTask: rate(rows, "transfer", .8),
    independentRecovery: rate(rows, "repair", .8),
    day7: {
      pending: rows.length - closed.length, missed: closed.length - observed.length,
      observed: observed.length, soloAmongObserved: rate(observed, "day7", .75).fraction,
      includingMissed: rate(closed, "day7", .75)
    }
  };
}

export function scoreRoster(csv: string, asOf: string) {
  const rows = readRoster(csv, asOf);
  const baseline = summarize(rows.filter(row => row.arm === "baseline"), asOf);
  const candidate = summarize(rows.filter(row => row.arm === "candidate"), asOf);
  function difference(a: number | null, b: number | null) {
    return a === null || b === null ? null : Number((b-a).toFixed(6));
  }
  return {
    asOf, baseline, candidate,
    candidateMinusBaseline: {
      firstRun: difference(baseline.firstRun.fraction, candidate.firstRun.fraction),
      medianSeconds: difference(baseline.successfulRunSeconds.median, candidate.successfulRunSeconds.median),
      independentIntroduction: difference(baseline.independentIntroduction.fraction, candidate.independentIntroduction.fraction),
      unfamiliarTask: difference(baseline.unfamiliarTask.fraction, candidate.unfamiliarTask.fraction),
      independentRecovery: difference(baseline.independentRecovery.fraction, candidate.independentRecovery.fraction),
      day7: difference(baseline.day7.includingMissed.fraction, candidate.day7.includingMissed.fraction)
    }
  };
}

if (process.argv[1]?.endsWith("python-trial.ts")) {
  try {
    const [, , action, argument, date] = process.argv;
    if (action === "init") console.log(newRoster(Number(argument)));
    else if (action === "score" && argument && date)
      console.log(JSON.stringify(scoreRoster(readFileSync(argument, "utf8"), date), null, 2));
    else throw new Error("Use init PAIRS or score ROSTER.csv YYYY-MM-DD.");
  } catch (error) {
    console.error(error instanceof Error && !("code" in error) ? error.message : "Cannot read the local roster.");
    process.exitCode = 1;
  }
}
