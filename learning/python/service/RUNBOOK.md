# Recovery card · Study Tracker

**Trigger.** A database read or write returns 503. Work in the disposable lab only. In this exercise the storage fault is an exclusive database lock held by a second connection. A real incident may have a different cause.

## Before the run

Predict the health count after one accepted write, one blocked write and one replay. Read the lock block in `drill.py`. Identify where the transaction is released if an expectation fails. Start the drill with `python3 -B drill.py`.

| Phase | Observation to check | Decision |
| --- | --- | --- |
| Before the fault | `/health` returns 200 with zero sessions. The first POST returns 201. | Record the first ID and proceed. |
| Lock held | Health and the second POST return 503. | Pause new writes. Save the failed event key with its original payload in the lab. A new key could double-count a write whose outcome was uncertain. |
| Lock released | Health returns 200 with one session. | Retry the second event once with its original key. Verify a 201 and a second ID. |
| Server restarted | Replay returns 200 with the second ID. Health shows two rows. | Compare the weekly report with the source records. A good count and a bad week label can coexist. |
| Closeout | The repaired report shows one row for 2026-W01 and 75 minutes. | Record remaining risk, customer impact and one preventive check. |

If the count drifts, a key conflicts, or storage remains unavailable, stop the drill and capture the failed phase. Never clear a database to turn a failure green. Inspect the lock owner's scope, transaction exit and database path. A fresh run intentionally starts a separate temporary database.

## Rehearse a rollback

In two disposable copies, keep the original learner file in one and your patch in the other. Run `checks.py` in both. Treat a changed key returning 201, a missing session after restart, or a new failing regression as a release blocker. Stop the candidate. Start the previously recorded build in its own copy, verify health **and** compare known business results. The starter deliberately has a reporting bug, so returning to it would restore that bug. If neither version meets the contract, keep the report unavailable and escalate. Reverting code cannot restore missing data.

Write the incident note in four sentences. Describe the symptom, evidence, containment and recovery test. Include the number of affected synthetic events. Keep the database lock exercise separate from the date defect. The same 503 signal can be observed with either version of the reporting code.
