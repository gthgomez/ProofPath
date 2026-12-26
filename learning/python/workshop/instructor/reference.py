"""Worked answers. Compare only after a learner has tried an independent task."""

import asyncio
from collections import deque
from dataclasses import dataclass


def counts(labels):
    result = {}
    for label in labels:
        name = label.strip().lower()
        if name:
            result[name] = result.get(name, 0) + 1
    return result


def remember(topic, history=None):
    if history is None:
        history = []
    return history + [topic]


def snapshot(log):
    return {name: times.copy() for name, times in log.items()}


def make_streak(limit):
    streak = 0

    def record(minutes):
        nonlocal streak
        if minutes >= limit:
            streak += 1
        else:
            streak = 0
        return streak

    return record


def leaderboard(totals):
    return sorted(totals, key=lambda name: (-totals[name], name))


@dataclass(frozen=True)
class Session:
    topic: str
    minutes: int


def new_session(topic, minutes) -> Session:
    if not isinstance(topic, str) or not topic.strip():
        raise ValueError("Expected a nonblank topic")
    if type(minutes) is not int or minutes <= 0:
        raise ValueError("Expected positive whole minutes")
    return Session(topic.strip(), minutes)


def positives(readings):
    for value in readings:
        if value > 0:
            yield value


def read_title(open_text):
    with open_text() as stream:
        return stream.readline().strip()


def find_pair(costs, budget):
    earliest = {}
    for j, cost in enumerate(costs):
        needed = budget - cost
        if needed in earliest:
            return (earliest[needed], j)
        earliest.setdefault(cost, j)
    return None


def shortest_block(minutes, goal):
    start = 0
    total = 0
    best = len(minutes) + 1
    for stop, value in enumerate(minutes):
        total += value
        while total >= goal:
            best = min(best, stop - start + 1)
            total -= minutes[start]
            start += 1
    return best if best <= len(minutes) else 0


def insertion_index(times, target):
    lo, hi = 0, len(times)
    while lo < hi:
        mid = (lo + hi) // 2
        if times[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo


def balanced(text):
    pairs = {")": "(", "]": "["}
    stack = []
    for char in text:
        if char in "([":
            stack.append(char)
        elif char in pairs:
            if not stack or stack.pop() != pairs[char]:
                return False
    return not stack


def height(tree):
    if tree is None:
        return 0
    _, children = tree
    return 1 + max((height(child) for child in children), default=0)


def hops(routes, start, end):
    seen = {start}
    queue = deque([(start, 0)])
    while queue:
        stop, distance = queue.popleft()
        if stop == end:
            return distance
        for neighbor in routes.get(stop, []):
            if neighbor not in seen:
                seen.add(neighbor)
                queue.append((neighbor, distance + 1))
    return None


def plans(minutes):
    ways = [0] * (minutes + 1)
    ways[0] = 1
    for total in range(1, minutes + 1):
        for step in (2, 3):
            if total >= step:
                ways[total] += ways[total - step]
    return ways[minutes]


async def pair_reads(read):
    north, south = await asyncio.gather(read("north"), read("south"))
    return (north, south)


def distinct_run(badges):
    previous = {}
    start = best = 0
    for end, badge in enumerate(badges):
        if badge in previous:
            start = max(start, previous[badge] + 1)
        previous[badge] = end
        best = max(best, end - start + 1)
    return best


def overlap(a, b):
    return a[0] < b[1] and b[0] < a[1]


REPORT = """
SELECT p.id, COALESCE(s.total, 0), COALESCE(b.earned, 0)
FROM people p
LEFT JOIN (
    SELECT person_id, SUM(minutes) AS total
    FROM sessions GROUP BY person_id
) s ON s.person_id = p.id
LEFT JOIN (
    SELECT person_id, COUNT(*) AS earned
    FROM badges GROUP BY person_id
) b ON b.person_id = p.id
ORDER BY p.id
"""


def feasible(jobs, dependencies):
    outgoing = {job: [] for job in jobs}
    missing = {job: 0 for job in jobs}
    for earlier, later in set(dependencies):
        outgoing[earlier].append(later)
        missing[later] += 1
    ready = deque(job for job in jobs if missing[job] == 0)
    done = 0
    while ready:
        job = ready.popleft()
        done += 1
        for later in outgoing[job]:
            missing[later] -= 1
            if missing[later] == 0:
                ready.append(later)
    return done == len(jobs)


def next_page(rows, cursor, size):
    return [row for row in rows if row > cursor][:size]


LATEST = """
SELECT learner, stamp, id, outcome
FROM attempts a
WHERE NOT EXISTS (
    SELECT 1 FROM attempts b
    WHERE b.learner = a.learner
      AND (b.stamp > a.stamp OR (b.stamp = a.stamp AND b.id > a.id))
)
ORDER BY learner
"""
