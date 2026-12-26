"""Open practice checks. These execute your local Python with normal permissions."""

import asyncio
import importlib
import io
import itertools
import sqlite3
import sys
import traceback
from contextlib import closing
from dataclasses import is_dataclass
from pathlib import Path


def same(got, expected, context):
    # False == 0 and True == 1 in Python. A wrong return type can hide a bug.
    if isinstance(expected, int):
        correct_type = type(got) is type(expected)
    else:
        correct_type = isinstance(got, type(expected))
    if not correct_type or got != expected:
        raise AssertionError(f"{context} -> expected {expected!r}, received {got!r}")


def must_raise(kind, action, context):
    try:
        action()
    except kind:
        return
    raise AssertionError(f"{context} should raise {kind.__name__}")


def sequences(options, max_size):
    for size in range(max_size + 1):
        yield from itertools.product(options, repeat=size)


def labels(m):
    for raw, expected in [
        ([], {}),
        (["", "\t", "   "], {}),
        ([" SQL", "sql ", "Types ", "sQl", "  "], {"sql": 3, "types": 1}),
        ([" Queue A ", "QUEUE A", "Queue  A"], {"queue a": 2, "queue  a": 1}),
    ]:
        same(m.counts(raw.copy()), expected, f"counts({raw!r})")


def histories(m):
    first = m.remember("sql")
    second = m.remember("loops")
    same(first, ["sql"], "look again at the first result after the second call")
    same(second, ["loops"], "a second call with no history")
    again = m.remember("sql")
    again.append("new")
    same(first, ["sql"], "same topic on two calls still needs separate histories")
    old = ["files", "loops"]
    extended = m.remember("loops", old)
    same(old, ["files", "loops"], "the caller's list after remember")
    same(extended, ["files", "loops", "loops"], "keep repeats")
    empty = []
    same(m.remember("x", empty), ["x"], "an empty list supplied by the caller")
    same(empty, [], "caller still owns an empty list")


def copies(m):
    row = [2, 7]
    old = {"a": row, "b": row, "c": []}
    new = m.snapshot(old)
    same(new, {"a": [2, 7], "b": [2, 7], "c": []}, "copy all rows")
    new["a"].append(9)
    same(old["a"], [2, 7], "the original a after editing the snapshot")
    same(new["b"], [2, 7], "two labels originally referenced the same list")
    old["c"].append(3)
    same(new["c"], [], "a later edit of the original empty row")
    empty = {}
    fresh = m.snapshot(empty)
    same(fresh, {}, "an empty log")
    fresh["topic"] = [1]
    same(empty, {}, "adding a topic must leave the original empty log unchanged")


def closure(m):
    a = m.make_streak(30)
    b = m.make_streak(4)
    first = m.make_streak(2)
    second = m.make_streak(2)
    same(first(2), 1, "first tracker with limit 2")
    same(second(2), 1, "different tracker with the same limit")
    same(first(3), 2, "first tracker still has its own streak")
    for fn, value, expected, limit in [
        (a, 29, 0, 30), (a, 30, 1, 30), (b, 9, 1, 4), (a, 31, 2, 30),
        (b, 2, 0, 4), (a, 60, 3, 30), (a, 3, 0, 30), (a, 30, 1, 30),
    ]:
        same(fn(value), expected, f"streak for limit {limit}, next value {value}")


def ranking(m):
    for values, expected in [
        ({}, []),
        ({"z": 3, "a": 1, "q": 3}, ["q", "z", "a"]),
        ({"az": 4, "aa": 4, "a": 4, "az0": 4}, ["a", "aa", "az", "az0"]),
        ({"x": 0, "b": 0, "a": 2, "c": 2}, ["a", "c", "b", "x"]),
    ]:
        same(m.leaderboard(values.copy()), expected, f"leaderboard({values})")


def records(m):
    for raw, minutes, topic in [(" SQL ", 4, "SQL"), ("a b", 1, "a b"), ("\tC\n", 3, "C")]:
        got = m.new_session(raw, minutes)
        if not (is_dataclass(got) and isinstance(got, m.Session)):
            raise AssertionError("Return an instance of the supplied Session dataclass")
        same(got.topic, topic, "stored topic")
        same(got.minutes, minutes, "stored number")
        must_raise(AttributeError, lambda: setattr(got, "minutes", 7), "field assignment")
    invalid = [("", 1), ("   ", 7), ("\t", 7), (None, 2), (31, 2)]
    invalid.extend(("code", n) for n in (True, False, 0, -2, 2.0, "2", None))
    for args in invalid:
        must_raise(ValueError, lambda: m.new_session(*args), f"new_session{args!r}")


def streaming(m):
    seen = []

    def readings():
        for value in [-1, 0, 4, 9, 9, 0]:
            seen.append(value)
            yield value

    it = m.positives(readings())
    same(seen, [], "input consumed before the first request")
    if iter(it) is not it:
        raise AssertionError("Return an iterator so next(result) works")
    same(next(it), 4, "first positive reading")
    same(seen, [-1, 0, 4], "stop reading as soon as one result is ready")
    same(next(it), 9, "second positive reading")
    same(seen, [-1, 0, 4, 9], "stop reading as soon as the second result is ready")
    same(list(it), [9], "remaining readings")
    same(list(m.positives(iter([]))), [], "empty stream")


def cleanup(m):
    class Stream(io.StringIO):
        consumed = 0

        def close(self):
            if not self.closed:
                self.consumed = self.tell()
            super().close()

    class Damaged(Stream):
        def readline(self, *args, **kwargs):
            raise OSError("simulated read failure")

        read = readline
        readlines = readline
        __next__ = readline

    for text, result in [
        ("  One \nTwo\n", "One"), ("", ""), (" single", "single"), ("\nhi\n", ""),
    ]:
        stream = Stream(text)
        same(m.read_title(lambda: stream), result, f"input {text!r}")
        same(stream.closed, True, "closed after a successful read")
        same(stream.consumed, len(io.StringIO(text).readline()), "read only line one")
    stream = Damaged("unreadable")
    must_raise(OSError, lambda: m.read_title(lambda: stream), "a broken stream")
    same(stream.closed, True, "closed after a failed read")


def pairing(m):
    for costs in sequences((-2, -1, 0, 1, 3), 4):
        for budget in (-4, -1, 0, 2, 3, 7):
            expected = next(
                ((i, j) for j in range(len(costs)) for i in range(j)
                 if costs[i] + costs[j] == budget),
                None,
            )
            got = m.find_pair(list(costs), budget)
            same(got, expected, f"costs {costs}, budget {budget}")
            if got is not None and any(type(i) is not int for i in got):
                raise AssertionError("Both indices must be integers")


def window(m):
    for values in sequences((0, 2, 5), 5):
        for goal in (1, 5, 7, 12):
            expected = min(
                (j - i for i in range(len(values)) for j in range(i + 1, len(values) + 1)
                 if sum(values[i:j]) >= goal),
                default=0,
            )
            same(m.shortest_block(list(values), goal), expected, f"{values}, goal {goal}")


class Meter:
    """A sorted sequence. Count reads independently of the speed of the computer."""

    def __init__(self, times):
        self.times = times
        self.reads = 0

    def __len__(self):
        return len(self.times)

    def __getitem__(self, index):
        if isinstance(index, slice):
            raise AssertionError("Use indexing, not slices, to preserve measurement")
        self.reads += 1
        return self.times[index]


def searching(m):
    for n in range(6):
        for values in itertools.combinations_with_replacement((-3, 1, 4), n):
            for target in (-5, -3, 1, 2, 4, 5):
                expected = sum(value < target for value in values)
                got = m.insertion_index(Meter(values), target)
                same(got, expected, f"insert {target} into {values}")
    over_budget = []
    for size in (64, 4096):
        # Allow repeated comparisons at a midpoint, but catch a full linear scan.
        limit = 6 * size.bit_length() + 6
        cases = [
            (range(size), size, size), (range(size), size // 3, size // 3),
            (range(size), 0, 0), (range(size), size - 1, size - 1),
            ([3] * size, 3, 0), (range(0, 2 * size, 2), size + 1, size // 2 + 1),
        ]
        for values, target, expected in cases:
            times = Meter(values)
            same(m.insertion_index(times, target), expected, f"insert {target} among {size} items")
            if target == size:
                print(f"     {size} items, {times.reads} indexed reads for an end insertion")
            if times.reads > limit:
                over_budget.append(f"{times.reads} reads for {size} items (budget {limit})")
    if over_budget:
        raise AssertionError(f"Correct index, but {over_budget[0]}. Which half can you rule out?")


def nesting(m):
    for text, expected in [
        ("", True), ("[hello (there)]", True), ("([)]", False), ("(()", False),
        ("x)[", False), (")(", False), ("text", True), ("()[]([()])", True),
        ("[(])", False), ("[]]", False), ("[)", False), ("{", True), ("[}]", True),
    ]:
        same(m.balanced(text), expected, f"balanced({text!r})")


def trees(m):
    leaf = ("start", [])
    two = ("small", [leaf])
    for tree, expected in [
        (None, 0), (leaf, 1), (two, 2), (("wide", [leaf, leaf, leaf]), 2),
        (("root", [leaf, ("deeper", [leaf, two])]), 4),
        (("root", [two, None, leaf]), 3), (("empty", [None]), 1),
    ]:
        same(m.height(tree), expected, f"height({tree!r})")


def routing(m):
    graph = {"a": ["b", "c"], "b": ["d"], "c": ["e"], "d": ["a", "e"]}
    for start, end, expected in [
        ("a", "a", 0), ("a", "e", 2), ("e", "a", None), ("a", "f", None),
        ("f", "f", 0), ("b", "c", 3), ("d", "b", 2),
    ]:
        copy = {key: list(values) for key, values in graph.items()}
        same(m.hops(copy, start, end), expected, f"shortest route {start} to {end}")
    same(m.hops({}, "x", "z"), None, "empty graph with different endpoints")
    same(m.hops({"Union": ["Lake"]}, "Union", "Lake"), 1, "a stop name is one node")


def scheduling(m):
    # Independent oracle by direct enumeration of every possible short plan.
    totals = [0] * 23
    for steps in sequences((2, 3), 11):
        if sum(steps) < len(totals):
            totals[sum(steps)] += 1
    for minutes, expected in enumerate(totals):
        same(m.plans(minutes), expected, f"plans({minutes})")


def concurrency(m):
    async def measure(held, north, south):
        started = []
        both = asyncio.Event()

        async def read(label):
            started.append(label)
            if len(started) == 2:
                both.set()
            await both.wait()
            if label == held:
                await asyncio.sleep(0)
            return {"north": north, "south": south}[label]

        try:
            result = await asyncio.wait_for(m.pair_reads(read), timeout=2)
        except asyncio.TimeoutError as exc:
            raise AssertionError("Each read waits for both to start. Did you await one first?") from exc
        same(sorted(started), ["north", "south"], "start both requests once")
        same(result, (north, south), f"{held} finishes later")

    async def failure(failed):
        async def read(label):
            if label == failed:
                raise OSError("offline sensor")
            return 0

        try:
            await asyncio.wait_for(m.pair_reads(read), timeout=2)
        except asyncio.TimeoutError as exc:
            raise AssertionError("Failed read did not finish") from exc
        except OSError:
            return
        raise AssertionError("Do not conceal an upstream OSError")

    for held, a, b in [("north", 41, 9), ("south", -1, 0)]:
        asyncio.run(measure(held, a, b))
        asyncio.run(failure(held))


def badges(m):
    for ids in sequences(("a", "b", "c"), 6):
        expected = max(
            (j - i for i in range(len(ids)) for j in range(i + 1, len(ids) + 1)
             if len(set(ids[i:j])) == j - i),
            default=0,
        )
        same(m.distinct_run(list(ids)), expected, f"distinct_run({ids})")
    same(m.distinct_run(list("abcdaef")), 6, "repeat followed by new badges")
    same(m.distinct_run(["A", "a"]), 2, "IDs are case-sensitive")


def rooms(m):
    spans = list(itertools.combinations(range(6), 2))
    for a, b in itertools.product(spans, repeat=2):
        expected = bool(set(range(*a)) & set(range(*b)))
        same(m.overlap(a, b), expected, f"intervals {a} and {b}")


def query(sql, tables):
    with closing(sqlite3.connect(":memory:")) as db:
        for table, columns, rows in tables:
            db.execute(f"CREATE TABLE {table} ({columns})")
            marks = ",".join("?" for _ in columns.split(","))
            db.executemany(f"INSERT INTO {table} VALUES ({marks})", rows)
        db.execute("PRAGMA query_only = ON")
        return db.execute(sql).fetchall()


def report(m):
    for ids, minutes, awards in [
        ([], [], []),
        ([6, 2, 1, 7, 10], [(2, 5), (2, 5), (6, 1)], [2, 2, 7]),
        ([9, 5], [(9, 0), (9, 3), (9, 4)], [5, 5, 5, 9, 9]),
    ]:
        tables = [
            ("people", "id INTEGER PRIMARY KEY", [(i,) for i in ids]),
            ("sessions", "id INTEGER PRIMARY KEY, person_id INTEGER, minutes INTEGER",
             [(i, person, n) for i, (person, n) in enumerate(minutes, 1)]),
            ("badges", "id INTEGER PRIMARY KEY, person_id INTEGER",
             [(i, person) for i, person in enumerate(awards, 1)]),
        ]
        expected = [(pid, sum(n for p, n in minutes if p == pid), awards.count(pid))
                    for pid in sorted(ids)]
        same(query(m.REPORT, tables), expected, f"report for people {ids}")


def prerequisites(m):
    jobs = ["cut", "test", "ship"]
    possible = list(itertools.product(jobs, repeat=2))
    for n in range(len(possible) + 1):
        for edges in itertools.combinations(possible, n):
            expected = any(
                all(order.index(a) < order.index(b) for a, b in edges)
                for order in itertools.permutations(jobs)
            )
            same(m.feasible(jobs.copy(), list(edges)), expected, f"dependencies {edges}")
    chain = [("cut", "test"), ("test", "ship"), ("ship", "review")]
    same(m.feasible(jobs + ["review"], chain.copy()), True, "valid chain of four jobs")
    same(m.feasible(jobs + ["review"], chain + [("review", "cut")]), False, "four-job cycle")
    same(m.feasible([], []), True, "no jobs")
    same(m.feasible(jobs, [("cut", "test")] * 2), True, "duplicate dependency")


def pages(m):
    rows = [(2, 9), (3, 1), (3, 2), (3, 4), (8, 2)]
    for cursor, size, expected in [
        ((1, 10), 1, rows[:1]), ((2, 9), 2, rows[1:3]),
        ((3, 1), 2, rows[2:4]), ((3, 3), 5, rows[3:]),
        ((3, 4), 1, rows[4:]), ((8, 2), 1, []), ((2, 9), 3, rows[1:4]),
    ]:
        same(m.next_page(rows.copy(), cursor, size), expected, f"after {cursor}, size {size}")
    same(m.next_page([], (0, 0), 2), [], "empty page")
    same(m.next_page([(2, 1)], (1, 2000), 1), [(2, 1)], "ID size cannot override the timestamp")


def latest(m):
    for rows in [
        [],
        [("j", 3, 9, "late"), ("a", 2, 2, "redo"), ("j", 1, 19, "old"),
         ("a", 2, 3, "good"), ("j", 3, 11, "chosen")],
        [("x", 0, 5, "ok"), ("x", 0, 4, "old"), ("z", 1, 1, "ready")],
        [("p", 9, 2000, "old"), ("p", 10, 2, "new")],
    ]:
        columns = "learner TEXT, stamp INTEGER, id INTEGER PRIMARY KEY, outcome TEXT"
        expected = [max(row for row in rows if row[0] == person)
                    for person in sorted({r[0] for r in rows})]
        same(query(m.LATEST, [("attempts", columns, rows)]), expected, "latest attempts")


TASKS = [
    (labels, "Count labels"), (histories, "Fresh defaults"),
    (copies, "A reliable snapshot"), (closure, "Private state"),
    (ranking, "Two sort rules"), (records, "A record at the boundary"),
    (streaming, "One reading at a time"), (cleanup, "Close on failure"),
    (pairing, "Two receipts"), (window, "Shortest block"),
    (searching, "Locate and measure"), (nesting, "Bracket checker"),
    (trees, "Outline depth"), (routing, "Fewest transfers"),
    (scheduling, "Count possible schedules"), (concurrency, "Overlap two reads"),
    (badges, "Badge scanner"), (rooms, "Room conflict"), (report, "Participation report"),
    (prerequisites, "Job dependencies"), (pages, "Missing rows"), (latest, "Latest submission"),
]
GROUPS = {"core": range(1, 17), "mock-a": range(17, 20), "mock-b": range(20, 23),
          "all": range(1, len(TASKS) + 1)}


def module_name(number):
    return "learner" if number <= 16 else "mock_a" if number <= 19 else "mock_b"


def main(args):
    choice = args[0] if len(args) == 1 else ""
    if choice == "list":
        for n, (_, title) in enumerate(TASKS, 1):
            print(f"{n:2}  {title:<28} {module_name(n)}.py")
        return 0
    if choice in GROUPS:
        numbers = GROUPS[choice]
    elif choice in {str(i) for i in GROUPS["all"]}:
        numbers = [int(choice)]
    else:
        print("Use python check.py list | 1..22 | core | mock-a | mock-b | all")
        return 2
    passed = 0
    for n in numbers:
        task, title = TASKS[n - 1]
        name = module_name(n)
        try:
            task(importlib.import_module(name))
        except NotImplementedError:
            print(f"TODO {n:2}  {title}   Open {name}.py.")
        except Exception as exc:
            frames = traceback.extract_tb(exc.__traceback__)
            line = next((f.lineno for f in reversed(frames) if Path(f.filename).stem == name), None)
            if isinstance(exc, SyntaxError):
                line = exc.lineno
            location = f"  {name}.py line {line}" if line else ""
            print(f"FIX  {n:2}  {title}{location}\n     {type(exc).__name__}  {exc}")
            if isinstance(exc, SyntaxError):
                return 1
        else:
            passed += 1
            print(f"PASS {n:2}  {title}")
    print(f"{passed}/{len(numbers)} practice checks passed. Explain your approach next.")
    return 0 if passed == len(numbers) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
