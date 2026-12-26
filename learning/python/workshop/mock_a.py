"""Mock A. Read interviews.md before opening the checker."""


# 17. Return the length of the longest continuous run of unique badge IDs.
def distinct_run(badges):
    raise NotImplementedError


# 18. Repair the room scheduler. Intervals are nonempty and end-exclusive.
def overlap(a, b):
    return a[0] <= b[1] and b[0] <= a[1]


# 19. Replace the query. See interviews.md for schema, order and examples.
REPORT = """
SELECT p.id, SUM(s.minutes), COUNT(b.id)
FROM people p
JOIN sessions s ON s.person_id = p.id
JOIN badges b ON b.person_id = p.id
GROUP BY p.id
ORDER BY p.id
"""
