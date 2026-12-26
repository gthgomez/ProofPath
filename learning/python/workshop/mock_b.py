"""Mock B. Read interviews.md before opening the checker."""

from collections import deque


# 20. Can all jobs be completed? Each pair (a, b) requires a before b.
def feasible(jobs, dependencies):
    raise NotImplementedError


# 21. Repair the next-page function. Rows are ordered by (timestamp, id).
def next_page(rows, cursor, size):
    return [row for row in rows if row[0] > cursor[0]][:size]


# 22. Return one whole latest submission per learner with any submissions.
LATEST = """
SELECT learner, MAX(stamp), id, outcome
FROM attempts
GROUP BY learner
ORDER BY learner
"""
