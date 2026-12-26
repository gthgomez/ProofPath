# Workshop review guide

Use a fresh copy for a new group. Keep [the worked solutions](reference.py) out of the learner's first attempt. The checker and exercises are public. These are local rehearsals. They cannot establish unassisted interview performance, a verified credential or employment experience.

## Qualify a fresh copy

From `learning/python/workshop`, run `python -B instructor/verify.py`. This checks the worked answers, accepted alternatives, wrong implementations and actual learner command on unchanged starters. It deliberately fails on a solved starter pack. Use `python check.py all` for a learner's own work. A nonzero status from that second command means some work is still unfinished or incorrect.

The instructor check uses specific mistakes as controls. For example, choosing the smallest first receipt index instead of the earliest finishing pair used to survive a narrower generated data set. The case `[3, 1, 1, -1]` at budget 2 distinguishes them. Keep it when changing the problem. The reference takes expected linear time, but the slower correct double loop is accepted too. Discuss the difference.

Secondary controls challenge shared streaks for equal limits, truncated sort keys, premature buffering after one yield, skipped blank titles, linear search, irrelevant bracket types, tree shape, case-sensitive IDs, page size and cursor ordering. Further cases cover repeated names, empty snapshots, whitespace, multi-letter stop names, numeric sorting, longer cycles and large submission IDs. For a fresh pack, expect 22 references and 17 alternate implementations to pass, 39 wrong implementations and 22 starters to fail.

## Facilitate a lab

1. Ask the learner to explain the input and expected output without typing. If the words are unclear, clarify them before assessing.
2. Ask for one case beyond the example. Let the learner run it. When stuck, ask what the next value should be. Record whether the intervention supplied syntax, a strategy or an answer.
3. After a passing run, change one requirement. Ask which existing test should fail and why. For a delayed practice check, use a fresh context a week later before any warm-up.
4. Review one function in a clean copy. Let a second person reproduce its result and ask a follow-up. Keep learner consent and the minimum necessary evidence. Do not post submissions or identifiers.

### What to listen for

| Labs | Reasoning you can ask to see | Common repair |
| --- | --- | --- |
| 1–3 | Trace identity across two calls and two shared rows. | Clean keys before counting. Allocate a fresh container at each level that must be independent. |
| 4–6 | Explain state lifetime, tied sort order and boolean validation. | Keep state per closure. Use a secondary key. Validate before constructing the frozen object. |
| 7–8 | Identify exactly when the source advances and when it closes. | Yield one item at a time. Ensure cleanup even if a read fails. |
| 9–10 | State why an earlier match or a shorter valid block cannot have been skipped. | Store the earliest index per price. Shrink a qualifying window repeatedly while nonnegative data preserves monotonicity. |
| 11–12 | Explain why a search terminates and why balanced counts alone are insufficient. | Preserve the leftmost feasible position. Match a closer only to the top of the stack. |
| 13–15 | Compare maximum path length, minimum hops and number of paths. | Define the empty case first. Use breadth-first layers for equal edge costs. Split plans by final step. |
| 16 | Demonstrate that both tasks start and explain how an exception escapes. | Schedule both before awaiting completion. Preserve input order and address outstanding work on error as a follow-up. |

### Cost checks

For lab 11, the supplied binary search makes 6 and 12 indexed reads on the two end-insertion samples. A full linear scan can produce the correct index but will exceed the published limits of 48 and 84 reads on these samples. The budget allows six reads per binary digit of the input length plus six more. It is a practice check, so ask for a bound beyond these observations. Lab 13 uses time proportional to nodes and call stack proportional to height. Lab 14 explores reachable vertices and outgoing edges once with a visited set and queue. Lab 15 performs linearly many additions, although large integer arithmetic grows more expensive as counts grow.

## Run an interview

Use [the prompts](../interviews.md). Let the candidate choose whether to type or speak the reasoning. Keep prompting neutral. Give a follow-up only after the original submission. If you provided a technique, record that fact. Alternate the task order across learners. Public exercises cannot serve as held-out tests when the learner has already seen them.

### A • Event check-in

- **Coding.** Ask why the left boundary may never move backward. `ABBA` exposes an obsolete index. A last-seen map can achieve expected O(n) time and O(u) space for u unique IDs. Ask for actual start and end positions on ties.
- **Repair.** A correct overlap requires each start to precede the other end strictly. Ask the candidate to distinguish adjacent intervals from a one-minute overlap. Both comparisons are constant time.
- **SQL.** Expect one combined row for every pair of child rows in the original join. Aggregating each table before joining or using correlated subqueries both work. `SUM(DISTINCT minutes)` loses valid equal-length sessions. Ask about the cost of a correlated query without indexes.
- **Design.** Look for an event identity stable through retries, conflict handling, durable acceptance before queue deletion and reproduction of a lost acknowledgment. Ask how a mismatched retry would be surfaced without double-crediting it.
- **Experience.** Ask to see the actual changed input and result. Reward honest limits on what the evidence establishes.

### B • Learning platform

- **Coding.** Removing jobs with no unmet prerequisites or detecting an active-path revisit both work. Require an explanation of disconnected components and duplicate edges. A graph traversal can use O(V + E) time and space for V jobs and E dependencies. Ask whether revisiting a finished node proves a cycle.
- **Repair.** Compare the entire ordered key and exclude equality. A simple scan works. Binary search followed by a bounded slice can take O(log n + k) time for k returned rows. Ask about rows added during pagination.
- **SQL.** Compare the timestamp first and the ID second within each learner. A correlated latest-row lookup, a matching anti-join or a ranked subquery can work. Probe how ties survive a timestamp-only join.
- **Design.** Ask what persists separately for drafts and verified attempts. Look for access scoped to the learner, versioned submission identity, an explicit conflict rule and replayable recovery.
- **Experience.** Probe what would cause the candidate to reverse their decision again. Ask for the before-and-after result.

## Score observed work

Score each dimension on its own. Record one observation and one next practice task beside the score. When a dimension could not be observed, mark it **unobserved** and schedule another opportunity. Reserve zero for an attempted dimension with no usable evidence.

| Dimension | 1 • coached or incomplete | 2 • independent and correct | 3 • adapts correctly |
| --- | --- | --- | --- |
| Coding | Needs the algorithm or misses an edge | Solves, tests and explains time and space | Handles a new constraint and justifies the change |
| Debugging | Changes the symptom only | Reproduces, repairs and adds a regression | Prevents a related failure after a follow-up |
| SQL | Drops rows, inflates totals or misses ties | Produces exact rows and explains why | Handles a changed reporting rule and discusses cost |
| Design | Describes only normal operation | Explains contracts, data ownership, failure and recovery | Revises the plan for a new failure and checks data integrity |
| Communication | Requires leading questions or speculates | Clarifies, explains evidence and admits limits | Revises an assumption using a test or reviewer challenge |

For an independent review, collect two distinct fresh work samples on different occasions at level 2 or above for each applicable skill. Treat that threshold as a proposed practice rule. Preserve the original attempt when coaching follows. Reassess an unresolved data-loss risk. Ask another reviewer to score the same samples independently and reconcile disagreements against specific behaviors. Avoid averaging away a missing competency.
