# Measure independent work

Use Python 3.10 or newer. Both CSV templates are intentionally blank. Make private copies outside your checkout. Keep one work file per person and one study file per comparison group. Use random IDs. Exclude names, contacts, free text, submitted code, links and credentials. Store consent separately, define who may read the records, give participants withdrawal instructions and set a deletion date. Never upload these files to a repository.

```sh
python -B check_review.py
python -B review.py study study.csv 2026-12-26
python -B review.py work work.csv 2026-12-26
```

Replace the file and date with your private copy and last fully closed local date. The scorer only reads the chosen file. It checks recorded claims and cannot authenticate a reviewer or prove the absence of help. Its regression fixtures are synthetic.

## Study A · Can a beginner get started?

Keep the existing [beginner protocol](../../../docs/learning/python-beginner-trial.md), introductory route and scoring unchanged. Time a genuine first run on a disposable profile. Keep onboarding time separate. Include learners who need help and preserve technical failures. An observer can stop a session. Do not substitute a scripted browser test for an observation.

## Study B · Can a learner change a rule?

Use different groups from Study A. Compare the reviewed prior course with this version, on matched devices, before opening the new exercises to both groups. Preselect the sample size, devices, date, scoring and randomized assignments. Report teaching time separately. Start the denominator at consent and assignment. Include dropouts in the count unless they withdraw consent. Record skipped tasks as skip. Count missing outcomes explicitly. Keep withdrawals as an aggregate only where allowed.

Read this aloud after explaining the privacy arrangements.

> We are testing how the lesson teaches a rule. You can stop, skip, ask questions or decline recording. We will record anonymous outcomes and help used today and a week later. We will not collect your code. Would you like to take part?

Use a blank editor after lesson 24. Keep the task unseen. If the person has read these examples, substitute new data and an equivalent task for both arms before starting. Use the same prompts for both groups. Accessibility accommodations count as normal access.

1. **Immediate task.** A library charges no fee for books returned within 12 days, including day 12. Write a reusable function counting fee-free books in a list of elapsed days. Before running it, say which inputs distinguish the rule from equality alone.
2. **Ask for evidence.** Test an empty list, a repeated value and both sides of the boundary. Ask the learner to explain which line should change if the limit changes. The observer checks the result against a manual count, including a fresh list. Accept different valid algorithms.
3. **Return seven calendar days later, before review.** A package travels free when its price exceeds a supplied minimum. Write a function returning the number of qualifying items. A tie is excluded. Ask for a test exposing an inclusive comparison and a second minimum. Use the same checks on explanation and counterexample. Delay feedback until the first observation is recorded.

Record each first submission once. Later help and retries are instruction. Do not overwrite a first failure with a successful retry.

| Field | Interpretation |
| --- | --- |
| slot, arm, consent, day | Random unique slot, baseline or candidate, yes, YYYY-MM-DD of assignment. |
| initial | First functional result. Use pass, fail, skip or technical. A pass must match all cases. |
| ai, hint | Each is yes or no. Hint includes human coaching, example exposure, autocomplete solving the problem and answer lookup. Record AI separately, including AI suggestions. |
| explanation, counterexample | Each is yes or no. Require a correct account of the rule and an input that exposes a competing rule. An absent demonstration is no. |
| return_day, delayed, delayed_ai, delayed_hint | Complete together on day seven. Delayed pass requires the program, explanation **and** counterexample on the first attempt. Use the same help flags and result vocabulary. Leave all four blank for any missed or late visit. |

The primary estimate divides solo successes by all assigned starts whose return day has ended, including absences. The returned-visit estimate includes skipped and technical visits. Missing data produce null where a denominator is zero. Compare observed counts with missed, pending and assisted cases and disclose uncertainty. No small pilot establishes job readiness. Do not combine these outcomes with Study A.

## Work samples · What can a reviewer attest to?

Use a different task and artifact on two dates for each skill. Each performance needs two distinct reviewers using anonymous IDs. Give both reviewers the same artifact and have them score separately. Review one another’s interpretation on a practice artifact first. Preserve both ratings, discuss a disagreement, then resolve it transparently or run a new evaluation. Keep the original record. Do not adjust a low rating to meet a target.

| Skill | Two examples of what to observe |
| --- | --- |
| python | Rework a business rule from scratch. Later introduce a new data shape and explain the change. |
| retention | After seven days, solve a new task before review. Repeat with a different concept and start date. |
| algorithms | Justify a bounded search with measured reads. Explain when a window can move forward safely. |
| debugging | Reduce a traceback to the smallest example. Isolate a bad total across a date boundary. |
| testing | Distinguish multiple correct implementations from plausible defects. Protect an unanticipated regression. |
| backend | Prove persistence after restart. Handle conflicting requests without corrupting data. |
| recovery | Restore service after an outage and verify old records. Rehearse a faulty release and rollback. |
| collaboration | Address a specific review concern and show the change. Hand off a different task for a clean rerun. |
| interview | Use fresh equivalents of both mock loops. Require problem framing, implementation, testing and communication. |

One work.csv row represents one rating. Enter skill exactly as above. Use stable task, artifact and reviewer IDs with letters, digits, dashes or underscores. Keep a separate private record linking artifact IDs to the work. Use YYYY-MM-DD for day. For retention, learned records the earlier learning date. Leave it empty otherwise. Help is solo, coach, ai or both. Mark fresh yes only for unfamiliar work. Mark critical yes for data loss or another predeclared critical failure. Use no otherwise. A critical failure requires two new samples on later dates for that skill. Never recycle a task under a new name.

| Score | Anchor |
| --- | --- |
| 0 | Absent evidence or incorrect result. |
| 1 | Partial result or coaching needed. |
| 2 | Correct independent work with meaningful tests and a defensible explanation. |
| 3 | Meets 2 and adapts correctly to an unannounced change, explaining the trade-off. |

A repeated task, assisted sample, reused artifact, one reviewer or low score cannot establish the pair. Conflicting ratings remain visible. A reported pair is evidence for that skill only. Workplace experience requires real users, authorized work and longitudinal follow-up.
