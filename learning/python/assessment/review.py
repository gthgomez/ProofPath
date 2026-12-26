"""Offline review of de-identified work. A decision aid, never a credential."""
import argparse
import csv
import json
from collections import defaultdict
from datetime import date
from pathlib import Path
import re

SKILLS = ("python", "retention", "algorithms", "debugging", "testing", "backend",
          "recovery", "collaboration", "interview")
WORK = "skill task artifact day reviewer help score critical fresh learned".split()
TRIAL = "slot arm consent day initial ai hint explanation counterexample return_day delayed delayed_ai delayed_hint".split()


def require(condition, why):
    if not condition:
        raise ValueError(why)


def day(value):
    parsed = date.fromisoformat(value)
    require(parsed.isoformat() == value, "Use YYYY-MM-DD")
    return parsed


def load(path, columns):
    with path.open(encoding="utf-8-sig", newline="") as f:
        rows = csv.DictReader(f)
        require(rows.fieldnames == columns, "Check the header against the blank template.")
        for n, row in enumerate(rows, start=2):
            require(None not in row and all(v is not None for v in row.values()), f"Malformed row {n}")
            yield {k: v.strip() for k, v in row.items()}


def review(rows, as_of):
    # Each file covers one learner. A repeated task or artifact cannot turn
    # one performance into two. No file paths or private text are read.
    groups = defaultdict(list)
    artifacts = {}
    for r in rows:
        require(r["skill"] in SKILLS, "Unknown skill")
        for key in ("task", "artifact", "reviewer"):
            require(re.fullmatch(r"[A-Za-z0-9_-]{1,64}", r[key]), f"Use an anonymous ID for {key}")
        require(r["score"] in ("0", "1", "2", "3"), "Score must be 0 through 3")
        require(r["help"] in ("solo", "coach", "ai", "both"), "Invalid help category")
        require({r["critical"], r["fresh"]} <= {"yes", "no"}, "Check critical and fresh flags")
        require(day(r["day"]) <= as_of, "Future sample")
        if r["skill"] == "retention":
            require((day(r["day"]) - day(r["learned"])).days >= 7, "Retention needs a seven-day gap")
        else:
            require(not r["learned"], "Use learned only for retention")
        identity = (r["task"], r["day"], r["help"], r["fresh"])
        require(artifacts.setdefault(r["artifact"], identity) == identity,
                "The same artifact cannot describe different tasks or sessions")
        group = groups[(r["skill"], r["task"], r["artifact"])]
        require(all(prev["reviewer"] != r["reviewer"] for prev in group), "Duplicate reviewer")
        if group:
            require(all(r[k] == group[0][k] for k in ("day", "help", "fresh", "learned")),
                    "Reviewers disagree on sample metadata")
        group.append(r)

    # A fresh label cannot erase prior exposure. A second attempt on the
    # same day is ambiguous too. Distinct skills can use the same sample.
    appearances = defaultdict(set)
    for group in groups.values():
        r = group[0]
        appearances[r["task"]].add((r["day"], r["artifact"]))
    result = {}
    for skill in SKILLS:
        samples = [g for (name, _, _), g in groups.items() if name == skill]
        last_loss = max((g[0]["day"] for g in samples if any(r["critical"] == "yes" for r in g)), default="")
        accepted = []
        disagreements = 0
        for group in samples:
            r = group[0]
            if len({(x["score"], x["critical"]) for x in group}) > 1:
                disagreements += 1
                continue
            first = all(r["day"] < when or r["artifact"] == key
                        for when, key in appearances[r["task"]])
            if (first and len(group) >= 2 and r["help"] == "solo" and r["fresh"] == "yes"
                    and int(r["score"]) >= 2 and r["day"] > last_loss):
                accepted.append(r)
        pair = any(a["task"] != b["task"] and a["artifact"] != b["artifact"]
                   and a["day"] != b["day"] for a in accepted for b in accepted)
        result[skill] = {
            "samples": len(samples), "reviewed_solo": len(accepted),
            "assisted": sum(g[0]["help"] != "solo" for g in samples),
            "disputed": disagreements,
            "status": "review disagreement" if disagreements else "two samples recorded" if pair
                      else "reassess after critical failure" if last_loss else "evidence needed",
        }
    return result


def study(rows, as_of):
    seen = set()
    results = {}
    flags = {"yes", "no"}
    outcomes = {"pass", "fail", "skip", "technical"}
    for arm in ("baseline", "candidate"):
        results[arm] = dict(starts=0, first_solo=0, hinted=0, ai=0, technical=0,
                            pending=0, closed=0, missed=0, observed=0, delayed_solo=0,
                            delayed_help=0, delayed_technical=0)
    for r in rows:
        require(r["consent"] == "yes", "Keep only consenting starts. Never include contact details.")
        require(re.fullmatch("[a-zA-Z0-9_-]{1,32}",r["slot"]) and r["slot"] not in seen,
                "Use one anonymous slot per start")
        seen.add(r["slot"])
        require(r["arm"] in results and r["initial"] in outcomes, "Check arm and initial outcome")
        require({r["ai"], r["hint"], r["explanation"], r["counterexample"]} <= flags, "Invalid initial flags")
        gap = (as_of - day(r["day"])).days
        require(gap >= 0, "Start after reporting date")
        s = results[r["arm"]]
        s["starts"] += 1
        s["hinted"] += r["hint"] == "yes"
        s["ai"] += r["ai"] == "yes"
        s["technical"] += r["initial"] == "technical"
        s["first_solo"] += (r["initial"] == "pass" and r["ai"] == r["hint"] == "no"
                            and r["explanation"] == r["counterexample"] == "yes")
        if not r["return_day"]:
            require(not any(r[k] for k in ("delayed", "delayed_hint", "delayed_ai")), "Missing visit date")
            if gap < 7:
                s["pending"] += 1
            else:
                s["missed"] += 1
                s["closed"] += 1
        else:
            require((day(r["return_day"]) - day(r["day"])).days == 7 and gap >= 7,
                    "Only record day-seven visits that have happened")
            require(r["delayed"] in outcomes and {r["delayed_ai"], r["delayed_hint"]} <= flags,
                    "Record all delayed fields together")
            s["closed"] += 1
            s["observed"] += 1
            s["delayed_technical"] += r["delayed"] == "technical"
            solo = r["delayed_ai"] == r["delayed_hint"] == "no"
            s["delayed_help"] += not solo
            s["delayed_solo"] += solo and r["delayed"] == "pass"
    for s in results.values():
        s["first_rate"] = s["first_solo"] / s["starts"] if s["starts"] else None
        s["day7_rate"] = s["delayed_solo"] / s["closed"] if s["closed"] else None
        s["observed_rate"] = s["delayed_solo"] / s["observed"] if s["observed"] else None
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("work", "study"))
    parser.add_argument("csv", type=Path)
    parser.add_argument("as_of", help="Last fully closed date in the study time zone, YYYY-MM-DD")
    args = parser.parse_args()
    columns, operation = (WORK, review) if args.mode == "work" else (TRIAL, study)
    try:
        print(json.dumps(operation(load(args.csv, columns), day(args.as_of)), indent=2))
    except (ValueError, OSError, csv.Error) as exc:
        parser.error(str(exc))
