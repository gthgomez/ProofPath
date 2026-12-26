# Review note · Ticket 01

Use synthetic inputs and short, relevant outputs. Leave pending checks marked pending. Omit credentials, personal information and unrelated logs.

| Item | Your evidence |
| --- | --- |
| Candidate revision, Python and SQLite versions | |
| Expected result, observed result and user impact | |
| Two competing explanations and decisive observation | |
| New failing test and exact rerun command | |
| Reason the fix works at both ends of the year | |
| Passing tests, report rows and any failures still open | |
| Health, write and replay sequence through a restart | |
| Release decision, rollback trigger and remaining risk | |
| Help or tools used and what you can now do unaided | |
| Independent review status, revision, new input and finding | |
| Response to the review and fresh test result | |
| Delayed transfer date, outcome and help used | |

## Reviewer exercise

Start from a fresh copy of the named candidate. Run the learner's added test and `python3 -B checks.py`. Reproduce one case that the learner did not supply. Compare exact dates, topics and minutes. Review how key conflicts and failed writes affect later totals. Record any discrepancy before offering a solution. A real reviewer should describe their own checks and revision. A self-review is useful practice and stays labelled as such.
