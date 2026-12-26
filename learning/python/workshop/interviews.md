# Two interview rehearsals

[Practice setup](README.md) · [Skill drills](labs.md)

Do these after coding from a blank editor and working through joins and aggregation in SQL. Use one set now. Reserve the other for a later session. Each set combines three executable challenges with an architecture discussion and a concrete story from your work.

**How to run a round.** A partner can read one prompt at a time. Ask about uncertain requirements, trace an example, describe a simple correct solution, then write code. Save your own tests before opening the public checker. Compare time and extra space against your first approach. Record assistance honestly. Explain your thinking by voice or writing.

| Segment | Optional time | Work to capture |
| --- | --- | --- |
| Coding | 45 minutes | Clarifications, initial algorithm, tests, implementation and cost |
| Diagnosis and SQL | 35 minutes | Small failing example, repair, regression and exact rows |
| Design and experience | 30 minutes | Sketch, risk, recovery check and a concrete example of learning from feedback |

Start untimed. Adjust timing for access needs. A partner should change at least one requirement after seeing your solution. For an independent evaluation ask for a new, comparable problem you have never seen. Running these rehearsals again measures practice.

## A • Event check-in

Edit [mock_a.py](mock_a.py). Run `python check.py mock-a` to check all three executable tasks.

### 17. Badge scanner

A scanner records a list of case-sensitive badge IDs in arrival order. Find the longest **consecutive** block in which no badge repeats. Return its length, or 0 for an empty list. You may assume every ID is a string.

`["A", "B", "B", "C", "A"]` gives 3. Explain which arrivals make that result possible. Include one case where a repeat lies before your current block. Try to achieve linear expected time.

### 18. Room conflict

A host says two meetings can share a room if the first ends exactly when the next begins. Our checker booked an extra room. Fix `overlap(a, b)` for two intervals given as integer pairs of start and end minutes. Each start is strictly before its end. The start belongs to a meeting and the end does not. Return a boolean.

Before changing code, record a failing example. Then cover a meeting entirely inside another, reversed input order and a true gap. How would your answer change if the host required ten minutes of cleanup?

### 19. Participation report

Some visitors have missing or doubled session minutes. Replace `REPORT` with one SQLite query. These tables contain no nulls. Every child row belongs to a person. Each table has its own unique integer `id`.

| Table | Columns |
| --- | --- |
| `people` | `id` |
| `sessions` | `id`, `person_id`, `minutes` |
| `badges` | `id`, `person_id` |

Return one row per person ordered by ascending ID with person ID, total minutes and count of badges. Missing activity counts as zero. Two distinct sessions of equal duration both count.

Person 2 has two five-minute sessions and two badges. Person 6 has no activity. Their rows should be `(2, 10, 2)` and `(6, 0, 0)`. Draw the rows produced by the starter query before it groups them.

### Design and experience

An offline scanner retries a day's uploads after losing the response. Sketch a local queue, request fields, database rule and acknowledgment. Decide when a record can safely leave the queue. Discuss two scanners reporting different payloads for the same event ID. How could support confirm that a replay added no duplicate activity without collecting extra personal data?

Describe a mistake you caught by changing a test. Use your actual workshop work if needed. Show the first failing input, what you initially believed, how you corrected it and what still needs checking.

## B • A learning platform

Edit [mock_b.py](mock_b.py). Run `python check.py mock-b` for this set.

### 20. Job dependencies

Before a learner can download a report, some processing jobs must finish. `jobs` is a list of distinct names. An entry `(a, b)` in `dependencies` means a must finish before b. Both names exist in the list. Repeating a dependency changes nothing. Return whether an order finishing every job exists, assuming workers are available and jobs always finish after starting.

For jobs `["extract", "check", "export"]`, the pairs `[("extract", "check"), ("check", "export")]` allow completion. Adding `("export", "check")` prevents it. Include an isolated job, a job depending on itself and a cycle separate from a valid component. Explain how to return one valid order if requested.

### 21. Missing rows

A student sees results on page one and page two, but a submission is absent. The data remains unchanged while they page. Rows are strictly ordered pairs `(timestamp, id)` of integers. Many IDs can share one timestamp. The cursor is the last pair already shown, possibly absent from the current list. Return up to `size` rows strictly after the cursor in the same order. Size is a positive integer.

For `[(3, 1), (3, 2), (5, 1)]` with cursor `(3, 1)` and size 1, expect `[(3, 2)]`. Show that walking several pages neither duplicates nor skips an entry. Discuss how you would avoid scanning from the beginning for every page.

### 22. Latest submission

Replace `LATEST` with one SQLite query over the table below. No column contains a null.

| Column | Type and meaning |
| --- | --- |
| `learner` | Text identifier |
| `stamp` | Integer timestamp |
| `id` | Unique integer submission ID |
| `outcome` | Text value belonging to this row |

The table is called `attempts`. Return exactly one row per learner who has attempted work, ordered by learner ascending. Each row should contain learner, stamp, id and outcome from the same submission. Latest timestamp wins. On a timestamp tie, the greater ID wins.

A learner's submissions are `("q", 5, 8, "retry")`, `("q", 5, 9, "pass")` and `("q", 2, 40, "first")`. Select `("q", 5, 9, "pass")`. Explain why the outcome must come from that row.

### Design and experience

Design a results feed for a student who can have drafts on two devices. Sketch a write contract, ordering key and access rule. What should the user see when a delayed draft arrives after a verified submission? Describe a test for out-of-order delivery, a failure signal and a reversible release plan that preserves earlier evidence.

Describe a time you changed your mind after a reviewer asked a question or an experiment contradicted you. Show the evidence and one trade-off you made. If you have never worked on a team, say so and use a real individual example.

## Record a result

Keep the task version, date, tests you chose before running the checker, result, explanation of time and space, follow-up, reviewer and any assistance used. Score coding, debugging, SQL, design and communication separately with the [review guide](instructor/guide.md) after the exercise. A public check cannot evaluate a design conversation or verify an independent attempt.
