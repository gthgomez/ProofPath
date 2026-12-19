import { describe, expect, it } from "vitest";
import { newRoster, scoreRoster } from "../scripts/python-trial";

// Synthetic controls only. Never include fixture data in a participant report.
const header = newRoster(1).split("\n")[0];
const record = "123456789abc,baseline,yes,2026-03-07,solo,120,solo,solo,solo,solo,2026-03-14";
const score = (...rows: string[]) => scoreRoster([header, ...rows].join("\r\n"), "2026-03-15");

describe("offline Python trial scoring • synthetic controls", () => {
  it("allocates balanced blocks and treats unused slots as no evidence", () => {
    const roster = newRoster(6);
    const rows = roster.split("\n").slice(1);
    expect(rows).toHaveLength(12);
    for (let i=0; i<12; i+=2)
      expect(rows.slice(i, i+2).map(row=>row.split(",")[1]).sort()).toEqual(["baseline", "candidate"]);
    const report = scoreRoster(roster, "2026-03-15");
    expect(report.baseline.firstRun.meets).toBeNull();
    expect(report.candidate.successfulRunSeconds.under180).toBeNull();
    expect(report.candidateMinusBaseline.firstRun).toBeNull();
    expect(() => newRoster(0)).toThrow();
  });
  it("counts all starts, separates assistance, and excludes unsuccessful first runs only from timing", () => {
    const result = score(record,
      "123456789abd,baseline,yes,2026-03-07,help,240,help,skip,fail,,",
      "123456789abe,baseline,yes,2026-03-07,fail,,skip,help,skip,help,2026-03-14",
      "123456789abf,candidate,yes,2026-03-07,solo,90,solo,solo,solo,solo,2026-03-14");
    expect(result.baseline.firstRun).toMatchObject({ successes: 2, total: 3, helped: 1, meets: false });
    expect(result.baseline.successfulRunSeconds).toEqual({ measured: 2, median: 180, under180: false });
    expect(result.baseline.unfamiliarTask).toMatchObject({ successes: 1, total: 3, helped: 1, skipped: 1 });
    expect(result.baseline.day7).toMatchObject({ pending: 0, missed: 1, observed: 2,
      soloAmongObserved: .5, includingMissed: { successes: 1, total: 3, meets: false } });
    expect(result.candidateMinusBaseline).toMatchObject({ medianSeconds: -90, independentRecovery: .666667 });
    expect(JSON.stringify(result)).not.toContain("123456789abc");
  });
  it("counts pending visits only when observed or overdue and handles a daylight change", () => {
    const csv = header+"\n"+record.replace("solo,2026-03-14", ",");
    expect(scoreRoster(csv, "2026-03-14").baseline.day7).toMatchObject({ pending: 1, missed: 0, includingMissed: { meets: null } });
    expect(scoreRoster(csv, "2026-03-15").baseline.day7).toMatchObject({ pending: 0, missed: 1, includingMissed: { meets: false } });
    expect(scoreRoster(header+"\n"+record, "2026-03-14").baseline.day7.observed).toBe(1);
  });
  it("rejects duplicates, unauthorized observations, bad timings and unexpected personal fields", () => {
    expect(() => score(record, record.replace("baseline","candidate"))).toThrow(/duplicate/);
    for (const invalid of [
      record.replace("yes","no"), record.replace("120","301"), record.replace("120",""),
      record.replace("solo,120","fail,120"), record.replace("03-14","03-13"),
      record.replace("03-14","03-15"), record.replace("2026-03-14",""),
      record.replace("03-07","02-30"), record + ",private text",
      record.replace("solo","private text")
    ]) expect(() => score(invalid)).toThrow(/^Roster line 2 • (?!.*private text)/);
    expect(() => scoreRoster(header+"\n"+record, "2026-03-13")).toThrow(/follow-up/);
    expect(() => scoreRoster(header+"\n"+record, "2026-03-06")).toThrow(/Future/);
  });
});
