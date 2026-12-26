# Instructor check · Ticket 01

Keep this folder out of the initial handout if you supervise the exercise. The default commands work without it. After the attempt, run `python3 -B checks.py --reference` from the service folder. This substitutes only the reference week-label function. It should pass six checks. A reference run never certifies the learner's patch.

The original uses the calendar year and Monday-based week numbering. January dates before the first Monday can fall in week 00. The ISO convention pairs an ISO year with an ISO week. For example, 29 December 2025 and 1 January 2026 both belong to 2026-W01. Python's `date.isocalendar()` returns both from the same calculation. Accept any correct, portable implementation.

## Probe the repair

Ask the learner to predict the output before executing the instructor's new fixture. Use 30 December 2019 and 5 January 2020 in one topic, then 6 January 2020 in two topics. Expect the first pair in 2020-W01 and the later records in 2020-W02. A second useful probe is 3 January 2021, which belongs to 2020-W53. Test multiple durations so swapped sums are visible.

| Capability | Evidence required | Insufficient evidence |
| --- | --- | --- |
| Isolation | Uses observed IDs and counts to rule out duplicate writes | Infers the storage layer is correct from a single 200 |
| Reproduction | New test fails on the original and passes on the patch | Changes an expected result to match the bug |
| Repair | Exact labels, group counts and minutes survive a new fixture | Hardcodes the two dates from the report |
| Recovery | Explains 503, bounded retry, conflict, restart and risk of resetting data | Retries under a new key or deletes the file |
| Communication | Reviewer can rerun the patch and the learner addresses a new finding | Presents a copied trace as an independent review |
| Transfer | Handles another domain, explains assumptions and analyzes cost unaided | Repeats the original input under renamed variables |

Record each as independent, assisted or pending. For a failed capability, change the example and ask for another attempt. A complete local run demonstrates this task only.
