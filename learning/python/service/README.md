# Maintenance shift · The missing week

**Ticket 01, reporting.** A learner logged 30 minutes on Monday, 29 December 2025 and 45 on Thursday, 1 January 2026. They see two weeks in their report. Support suspects the client retried an upload. Operations says the service is healthy.

Your team owns a local Python service that records study sessions. Reproduce the report, distinguish a duplicate write from a reporting error, and submit a small patch that a reviewer can verify. Then operate the service through a storage outage.

## Start from a copy

Use a terminal in this folder on a desktop with Python 3.10+ and SQLite 3.24+. No package installation, account, external endpoint or cloud project is needed. On Windows replace `python3` with `py -3`. Use the synthetic records below. Keep this service on loopback. Anyone with local access to the port can use it.

```sh
python3 -B -c "import sys, sqlite3; print(sys.version, sqlite3.sqlite_version)"
python3 -B checks.py
python3 -B drill.py
```

The starter deliberately fails **one of six** checks, `test_week_at_new_year`. The drill uses a real temporary SQLite file and real HTTP connections to `127.0.0.1`. It stops its own server, opens another on the same file and wipes that temporary folder on exit. It never touches the ProofPath profile. An occupied port, missing SQLite, or a machine blocking loopback is an environment issue. Resolve that before claiming a learner result.

### Trace a single request

Read `drill.py` first. Follow `request` into `Handler.dispatch` in `tracker.py`. Find the validation, database write and report calculation. A status of 200 only says the request succeeded. Check the body as well.

| Call | Contract |
| --- | --- |
| `POST /sessions` | Send a JSON object containing a lowercase topic slug, YYYY-MM-DD date and integer minutes from 1 to 1440. Include an `Idempotency-Key` header of 1–64 letters, digits, hyphens or underscores. |
| First write | 201 and an ID. Replaying identical data under the same key returns 200 and that ID. Different data under that key returns 409 without changing the first record. |
| `GET /health` | A successful database read returns 200 and a count. Unavailable storage returns 503. Health alone cannot establish data correctness. |
| `GET /weekly` | One row per ISO week and topic, sorted by week and topic. Count and sum the accepted sessions only. ISO weeks run from Monday through Sunday. Week 1 contains January 4. |

To inspect requests by hand, run `python3 -B tracker.py` in terminal A. Copy its printed port. In terminal B, start `python3 -B` here and try the following. Set `port` to the number from terminal A.

```python
from drill import request
port = int(input("Local port? "))
session = {"topic": "python", "date": "2025-12-29", "minutes": 30}
request(port, "/sessions", key="reading-1", data=session)
request(port, "/sessions", key="reading-1", data=session)
request(port, "/health")
request(port, "/weekly")
```

Predict the count before the second POST. Try a changed duration with that same key, then repeat under a new key. Compare response bodies with the route and status log in terminal A. Press Enter in A to release the server and discard this database.

## Work the ticket

1. **Triage.** Before opening `learner.py`, write two plausible causes. Identify an observation that would eliminate each. Run the drill and record the two insert statuses, the replay status, the count and the returned weeks. Decide which layer is wrong.
2. **Write a failing test.** Create `test_regression.py` beside `checks.py`. Pick different dates. For example, 1 January 2021 belongs to 2020-W53, and 4 January starts 2021-W01. Compare an exact label and an exact total across Sunday and Monday. Run `python3 -B -m unittest -v test_regression`. Show the failure before changing the calculation.
3. **Repair.** Change `learner.py` only for the fix. Preserve its interface and the storage schema. Run your test, `python3 -B checks.py` and the drill again. Expect one Python row with week 2026-W01, two sessions and 75 minutes. Check a second topic and a subsequent week. Passing the original fixture alone leaves the edge cases unproven.
4. **Operate.** Follow [the recovery card](RUNBOOK.md). Compare what you observed with what you predicted. Report an error and a recovery in terms someone on a help desk could explain.
5. **Hand off.** Submit the patch, your regression test, and a [short review note](HANDOFF.md) in your own local working copy. Give a reviewer a fresh copy. Ask them to rerun both checks, propose one untested input, and describe a safe rollback. Keep their findings separate from your own run. For solo practice mark independent review pending.
6. **Return a week later.** Without the worked example, take a new ticket. Two calendar days that look unrelated may belong to the same reporting week. Build a function that groups support tickets by ISO week and queue, counts unique ticket IDs after replay, and rejects a repeated ID carrying conflicting data. Try shuffled order, a leap day, a year with 53 weeks and two queues. Explain the time and memory costs and one way to handle more records than fit in memory.

### Hints in increasing order

- Watch the count before and after replay. Which observation separates an extra write from accidental grouping?
- Check the year attached to the week as well as the week number. Find the Thursday of each reported week.
- Compare a date's calendar year with the first element of its `isocalendar()` result. Keep the year and week from the same convention.

### What this exercise establishes

The checks use a local single-request-at-a-time training server. The two-client check exercises repeated requests against that server. It cannot establish throughput, distributed concurrency, cloud deployment, authentication, or real on-call performance. Paste or attach results as self-reported work until someone independently reruns the patch. The instructor folder is for review after the attempt.
