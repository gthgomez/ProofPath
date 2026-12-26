# From a blank folder • The store receiving desk

A store sometimes scans the same shipment twice after a slow response. Build a small command-line tool that records each delivery once. Work in your own empty folder. Keep this assignment and the checker separate from your implementation. Use fictional item codes only.

## First release

Create `desk.py`. Use Python 3.10+ and its standard library. The operator passes a storage path, an action and the action's arguments. Use durable local storage. You can use SQLite or a file format you can defend. Explain how an interrupted write would affect the next run. This exercise assumes one operator and sequential requests.

```sh
python desk.py receipts.db receive day-1 cables 3
python desk.py receipts.db receive day-1 cables 3
python desk.py receipts.db totals
```

On Windows you may need `py -3`, and on macOS or Linux `python3`. A successful command exits with status zero and prints one JSON object on one line. Key order and spaces may differ.

| Action | Required behavior |
| --- | --- |
| `receive ID ITEM QUANTITY` | Save the delivery and print `{"result":"saved"}`. IDs and item names are case-sensitive nonempty ASCII letters, digits and hyphens. The checker supplies valid names. Quantity must be a decimal whole number from 1 to 10000, using ASCII digits without a sign. Leading zeros are allowed. |
| Same ID and same logical delivery | Return `{"result":"repeat"}`. Compare quantities as numbers. |
| Same ID with a different item or count | Exit with status 2 and print `{"error":"conflict"}`. Preserve all previous records. |
| Invalid quantity | Exit with status 2 and print `{"error":"quantity"}`. Do this before checking for a repeated ID. Preserve all previous records. |
| `totals` | Print a mapping such as `{"cables":3}`. A new store returns `{}`. Different storage paths must be independent. |

Write a failing test before the first fix. Save a reviewed copy of version one, including its own tests, before reading the next ticket. Ask a partner to repeat your instructions from a fresh directory using a path containing spaces.

Run the checker from the course's `learning/python` directory with your own trusted program's path. It launches real subprocesses with your user permissions. It does not isolate untrusted programs.

```sh
python check_delivery.py "path/to/your/desk.py" --release 1
```

## Second release

An operator needs the count for one item during a shift. Add `count ITEM`. It prints one entry, for example `{"cables":3}`. A missing item returns the requested key with a count of zero. This lookup must never create an inventory record. Reuse an existing store and keep every first-release command working. Add a test for an item whose name differs only in case.

Run `python check_delivery.py "path/to/second/desk.py" --release 2 --previous "path/to/first/desk.py"`. The checker writes with both versions, looks up an unknown item, switches back to version one and compares totals. Use genuinely separate saved revisions. Passing a second copy of the same program would miss the purpose of the rehearsal.

## Review and recovery

1. Hand over a short README, your tests, a small diff and the previous runnable revision. If you use Git, show the revision and the change with `git log -2 --oneline` and `git diff HEAD~1 HEAD`. Keep local database files and personal data out of the change.
2. Ask another person to invent a new sequence of deliveries, replay one and change one. They should predict the inventory first. Record the discrepancy, their review and your response. Rerun a fresh sequence after the fix.
3. Rehearse reverting the code while keeping the records. Explain when restoring an old database would lose accepted deliveries. Show how a teammate can tell that the counts survived.
4. After a week, take an unfamiliar change from the reviewer and implement it without the example. Explain your storage choice and how the design would need to change with simultaneous writers.

These are open practice checks. A reviewer still has to inspect the code, test quality, failure behavior, instructions and actual version history. [Return to the course](README.md).
