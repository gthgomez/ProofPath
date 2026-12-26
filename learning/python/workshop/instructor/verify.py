"""Check an untouched teaching pack. Run before giving it to learners."""

import asyncio
import bisect
import itertools
import subprocess
import sys
from collections import Counter
from pathlib import Path
from types import SimpleNamespace

BASE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE))

import check  # noqa: E402
from instructor import reference as ref  # noqa: E402


def alternative_streak(limit):
    count = [0]

    def observe(value):
        count[0] = 0 if value < limit else count[0] + 1
        return count[0]

    return observe


def close_explicitly(open_text):
    stream = open_text()
    try:
        return stream.readline().strip()
    finally:
        stream.close()


def first_pair(costs, target):
    for b in range(len(costs)):
        for a in range(b):
            if costs[a] + costs[b] == target:
                return (a, b)
    return None


def layers(tree):
    level = [tree] if tree else []
    depth = 0
    while level:
        depth += 1
        level = [child for _, children in level for child in children if child]
    return depth


def by_sets(graph, start, end):
    seen = set()
    layer = {start}
    distance = 0
    while layer:
        if end in layer:
            return distance
        seen.update(layer)
        layer = {v for u in layer for v in graph.get(u, [])} - seen
        distance += 1
    return None


async def scheduled(read):
    task = asyncio.create_task(read("south"))
    try:
        north = await read("north")
        return north, await task
    finally:
        if not task.done():
            task.cancel()
        await asyncio.gather(task, return_exceptions=True)


ALT = {
    1: dict(counts=lambda labels: Counter(s.strip().lower() for s in labels if s.strip())),
    2: dict(remember=lambda topic, history=(): [*history, topic]),
    3: dict(snapshot=lambda log: {k: list(v) for k, v in log.items()}),
    4: dict(make_streak=alternative_streak),
    5: dict(leaderboard=lambda d: sorted(sorted(d), key=d.get, reverse=True)),
    7: dict(positives=lambda seq: filter(lambda x: x > 0, seq)),
    8: dict(read_title=close_explicitly),
    9: dict(find_pair=first_pair),
    11: dict(insertion_index=bisect.bisect_left),
    13: dict(height=layers),
    14: dict(hops=by_sets),
    16: dict(pair_reads=scheduled),
    18: dict(overlap=lambda a, b: max(a[0], b[0]) < min(a[1], b[1])),
    19: dict(REPORT="""
        SELECT p.id, (SELECT COALESCE(SUM(minutes), 0) FROM sessions WHERE person_id=p.id),
        (SELECT COUNT(*) FROM badges WHERE person_id=p.id) FROM people p ORDER BY p.id
    """),
    20: dict(feasible=lambda jobs, edges: any(
        all(order.index(a) < order.index(b) for a, b in edges)
        for order in itertools.permutations(jobs))),
    21: dict(next_page=lambda rows, cursor, size:
             rows[bisect.bisect_right(rows, cursor):][:size]),
    22: dict(LATEST="""
        SELECT learner, stamp, id, outcome FROM attempts a WHERE id = (
            SELECT id FROM attempts b WHERE a.learner=b.learner
            ORDER BY stamp DESC, id DESC LIMIT 1
        ) ORDER BY learner
    """),
}


def insufficient_validation(topic, minutes):
    return ref.new_session(topic, int(minutes) if isinstance(minutes, bool) else minutes)


def leak_on_error(open_text):
    stream = open_text()
    text = stream.readline()
    stream.close()
    return text.strip()


async def sequential(read):
    return await read("north"), await read("south")


# Each mutation represents a misconception, separate from unimplemented stubs.
WRONG = [
    dict(counts=lambda strings: Counter(s.strip() for s in strings if s.strip())),
    dict(remember=lambda topic, history=[]: history.append(topic) or history),
    dict(snapshot=lambda log: log.copy()),
    dict(make_streak=lambda limit: ref.make_streak(limit + 1)),
    dict(leaderboard=lambda d: sorted(d, key=d.get, reverse=True)),
    dict(new_session=insufficient_validation, Session=ref.Session),
    dict(positives=lambda seq: iter([x for x in seq if x > 0])),
    dict(read_title=leak_on_error),
    dict(find_pair=lambda costs, budget: next(
        ((i, j) for i in range(len(costs)) for j in range(i + 1, len(costs))
         if costs[i] + costs[j] == budget), None)),
    dict(shortest_block=lambda xs, goal: ref.shortest_block(xs, goal + 1)),
    dict(insertion_index=bisect.bisect_right),
    dict(balanced=lambda text: text.count("(") == text.count(")")
         and text.count("[") == text.count("]")),
    dict(height=lambda tree: 1 + len(tree[1]) if tree else 0),
    dict(hops=lambda routes, a, b: ref.hops(routes, a, b) if a in routes else None),
    dict(plans=lambda n: ref.plans(n) if n else 0),
    dict(pair_reads=sequential),
    dict(distinct_run=lambda ids: len(set(ids))),
    dict(overlap=lambda a, b: a[0] <= b[1] and b[0] <= a[1]),
    dict(REPORT="""
        SELECT p.id, COALESCE(SUM(DISTINCT s.minutes), 0), COUNT(DISTINCT b.id)
        FROM people p LEFT JOIN sessions s ON p.id=s.person_id
        LEFT JOIN badges b ON p.id=b.person_id GROUP BY p.id ORDER BY p.id
    """),
    dict(feasible=lambda jobs, edges: all(a != b for a, b in edges)),
    dict(next_page=lambda rows, cursor, size: [r for r in rows if r >= cursor][:size]),
    dict(LATEST="""
        SELECT learner, stamp, id, outcome FROM attempts WHERE id IN (
            SELECT MAX(id) FROM attempts GROUP BY learner
        ) ORDER BY learner
    """),
]


def memoized_single(topic, history=None, cache={}):
    if history is not None:
        return ref.remember(topic, history)
    return cache.setdefault(topic, [topic])


def trim_spaces(topic, minutes):
    if not isinstance(topic, str) or not topic.strip(" ") or type(minutes) is not int or minutes <= 0:
        raise ValueError
    return ref.Session(topic.strip(" "), minutes)


def shared_streak(limit, shared={}):
    return shared.setdefault(limit, ref.make_streak(limit))


def only_first_lazy(source):
    values = ref.positives(source)
    first = next(values, None)
    if first is not None:
        yield first
    yield from list(values)


def first_nonblank(open_text):
    with open_text() as stream:
        return next((line.strip() for line in stream if line.strip()), "")


def last_branch(tree):
    if tree is None:
        return 0
    return 1 + (last_branch(tree[1][-1]) if tree[1] else 0)


def flatten_cursor(rows, cursor, size):
    def key(pair):
        return 1000 * pair[0] + pair[1]

    return [row for row in rows if key(row) > key(cursor)][:size]


def short_cycles_only(jobs, edges):
    for size in range(1, 4):
        for order in itertools.permutations(jobs, size):
            if all((order[i - 1], order[i]) in edges for i in range(size)):
                return False
    return True


def linear_scan(times, target):
    for index in range(len(times)):
        if times[index] >= target:
            return index
    return len(times)


# Additional mistakes discovered by trying to pass the original public cases.
CHALLENGERS = [
    (2, dict(remember=memoized_single)),
    (3, dict(snapshot=lambda log: ref.snapshot(log) if log else log)),
    (4, dict(make_streak=shared_streak)),
    (5, dict(leaderboard=lambda d: sorted(d, key=lambda t: (-d[t], t[0])))),
    (6, dict(new_session=trim_spaces, Session=ref.Session)),
    (7, dict(positives=only_first_lazy)),
    (8, dict(read_title=first_nonblank)),
    (11, dict(insertion_index=linear_scan)),
    (12, dict(balanced=lambda s: ref.balanced(s.replace("{", "[").replace("}", "]")))),
    (13, dict(height=last_branch)),
    (14, dict(hops=lambda routes, a, b:
              ref.hops({k: list("".join(v)) for k, v in routes.items()}, a, b))),
    (17, dict(distinct_run=lambda ids: ref.distinct_run([s.lower() for s in ids]))),
    (19, dict(REPORT=ref.REPORT.replace("ORDER BY p.id", "ORDER BY CAST(p.id AS TEXT)"))),
    (20, dict(feasible=short_cycles_only)),
    (21, dict(next_page=lambda rows, cursor, size: ref.next_page(rows, cursor, min(size, 2)))),
    (21, dict(next_page=flatten_cursor)),
    (22, dict(LATEST="""
        SELECT learner, stamp, id, outcome FROM attempts a WHERE id = (
            SELECT id FROM attempts b WHERE a.learner=b.learner
            ORDER BY stamp * 1000 + id DESC LIMIT 1
        ) ORDER BY learner
    """)),
]


def require_rejection(i, mutant):
    task, title = check.TASKS[i - 1]
    try:
        task(SimpleNamespace(**mutant))
    except AssertionError:
        return
    raise AssertionError(f"Missed the wrong implementation for {i} {title}")


def verify():
    n = len(check.TASKS)
    if len(WRONG) != n:
        raise AssertionError("Each task needs a negative control")
    for i, ((task, _), mutant) in enumerate(zip(check.TASKS, WRONG), 1):
        task(ref)
        if i in ALT:
            task(SimpleNamespace(**ALT[i]))
        require_rejection(i, mutant)
    for i, mutant in CHALLENGERS:
        require_rejection(i, mutant)

    # Exercise the learner entry point too. A syntax error is not a valid starter.
    result = subprocess.run(
        [sys.executable, "-B", "check.py", "all"], cwd=BASE,
        capture_output=True, text=True, timeout=15,
    )
    lines = result.stdout.splitlines()
    rejected = [line for line in lines if line.startswith(("TODO ", "FIX "))]
    if (result.returncode != 1 or len(rejected) != n or result.stderr
            or not lines[-1].startswith(f"0/{n} practice checks")
            or any(line.startswith("     ") and "AssertionError" not in line for line in lines)):
        raise AssertionError(f"Expected an untouched starter.\n{result.stdout}\n{result.stderr}")
    print(f"{n} references passed, {len(ALT)} alternatives passed, "
          f"{len(WRONG) + len(CHALLENGERS)} wrong implementations rejected, "
          f"{n} original starters rejected.")


if __name__ == "__main__":
    verify()
