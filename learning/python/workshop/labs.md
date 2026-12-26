# Sixteen Python labs

[Setup and commands](README.md) · [Interview practice](interviews.md)

Edit the matching function in [learner.py](learner.py) and run `python check.py NUMBER`. Each function receives inputs from a caller. Return the requested result to that caller. Printing is useful for a trace, but cannot substitute for the return value. Inputs obey the stated conditions unless the exercise asks you to validate them.

## 1. Count labels

**Problem.** Your tracker shows separate topics for `" SQL "` and `"sql"`. Write `counts(labels)` for a list of strings. For each label, remove outer whitespace with `.strip()`, use `.lower()` and ignore empty results. Preserve spaces inside the label. Return a dictionary of counts.

**Trace.** For `[" SQL ", "   ", "sql", "API"]`, start with `{}`. The first label adds `"sql"` with count 1. The blank changes nothing. The third raises the count to 2. The final answer is `{"sql": 2, "api": 1}`.

Try this smaller example first. The second argument to `.get` is a fallback for a missing key.

```python
votes = {"blue": 2}
print(votes.get("red", 0))
print(votes.get("blue", 0))
```

Predict both lines. Now build a loop that handles one label, then repeats. If you get `KeyError`, which lookup assumed a topic already existed? If a count stays at 1, trace where you reset it.

**Change request.** Preserve the spelling of the first nonblank label in the display while matching later ones without regard to case. What extra information do you need?

## 2. Fresh defaults

**Problem.** The second user's history contains the first user's entry. Repair `remember(topic, history)`. Omitted history means a fresh list. When a list is supplied, preserve its order and duplicates. Return a new list with the topic appended. Keep previous results and caller data unchanged.

Run these calls together. Predict what the first result contains **after** the second call.

```python
a = remember("graphs")
b = remember("graphs")
print(a, b, a is b)
```

Python creates a default list when it defines the function. Later calls can edit that same object. `is` asks whether two names refer to the very same object. A common repair uses `None` to represent an omitted list. Compare `items.append(x)`, which edits a list, with `items + [x]`, which builds a new one.

**Change request.** Keep only the most recent three topics. Show that calling this five times cannot alter a saved result from yesterday.

## 3. A reliable snapshot

**Problem.** `snapshot(log)` receives a dictionary whose values are lists of integer minutes. Return a dictionary with equal values and a separate new list for **each** key. Later edits on either side must stay local.

```python
row = [15]
log = {"sql": row, "api": row}
saved = snapshot(log)
saved["sql"].append(5)
```

After the edit, the saved SQL row should read `[15, 5]`. The other three rows must still read `[15]`. A shallow dictionary copy duplicates the labels and their references. Sketch two arrows to `row`. Which arrows need fresh targets? For a first solution, loop over `log.items()` and make each new list explicitly.

**Change request.** If each minute becomes a dictionary containing a note, where would sharing still occur?

## 4. Private state

**Problem.** `make_streak(limit)` returns a function. Call the returned function with one integer minute count at a time. It returns the number of consecutive counts at or above the limit. A lower count resets the streak to zero. Two trackers must work independently.

A function may remember a name from its enclosing function. This is a closure.

```python
def make_ticket():
    issued = 0

    def take():
        nonlocal issued
        issued += 1
        return issued

    return take
```

`nonlocal` lets the inner function reassign the enclosing variable. `return take` hands back a callable. `return take()` would issue one ticket immediately. Try two separate ticket dispensers and interleave calls.

Even two trackers with the same limit need separate counters. For limit 30, the inputs `29, 30, 31, 1, 40` should return `0, 1, 2, 0, 1`. Locate the smallest example that distinguishes “at least” from “more than”.

**Change request.** Return the longest streak so far. Which two quantities must you remember?

## 5. Two sort rules

**Problem.** `leaderboard(totals)` receives topic names mapped to total minutes. Return a list of names ordered by decreasing minutes. On ties use ordinary ascending Python string order. For `{"z": 3, "a": 1, "q": 3}` expect `["q", "z", "a"]`.

`sorted` returns a new list. Its `key` argument takes a function that computes a comparison value for each item. For example, `sorted(["bus", "hi", "cat"], key=len)` puts the shortest word first. Equal-length words retain their original order.

On a tie between `"az"` and `"aa"`, comparing only the first letter is insufficient. Here is a different sort where each key gets its comparison value from a dictionary.

```python
lengths = {"North": 5, "Lake": 4, "Park": 4}

def width(name):
    return lengths[name]

print(sorted(lengths, key=width))
```

A tuple compares its first item, then uses the next item to break a tie. Compare `(-3, "q")` with `(-3, "z")` and `(-1, "a")`. Why would reversing the entire result spoil the order of tied names?

**Change request.** Put ties in original enrollment order. Can the built-in sort preserve that order for you?

## 6. A record at the boundary

**Problem.** Use the supplied `Session` class in `new_session(topic, minutes)`. Trim a nonblank string topic, preserving its case. Minutes must be a positive integer. Raise `ValueError` for any invalid input, including booleans, floats and digit strings.

```python
sample = Session("Maps", 20)
print(sample.topic, sample.minutes)
print(isinstance(True, int), type(True) is int)
```

A dataclass builds an initializer and comparison behavior from named fields. `frozen=True` blocks normal field assignment. The `int` annotation describes intent. It performs no value check. Decide which of `1`, `1.0` and `True` to admit before creating the record. Check the topic's type before using string methods. To signal invalid input, use e.g. `raise ValueError("Topic is empty")`.

**Change request.** Parse a line of text before validation. Decide where to handle an empty field and an unparseable number. Keep this function's boundary strict.

## 7. One reading at a time

**Problem.** `positives(readings)` must return an iterator over only the positive integers, in order, with duplicates. The source can be read only once. Consume nothing at creation. Stop consuming as soon as the caller has the next answer.

```python
def bells():
    yield "first"
    yield "second"

signals = bells()
print(next(signals))
print(list(signals))
```

A generator pauses at `yield` and resumes on the next request. For `[-2, 0, 4, 7]`, the first request should read exactly three values and give 4. A list comprehension might give the same final numbers while reading all four too soon.

**Change request.** Group readings into batches of three without storing the entire source. Decide what happens to the last incomplete batch.

## 8. Close on failure

**Problem.** The checker supplies `open_text`, a function taking no arguments that returns a fresh Python text stream. In `read_title(open_text)`, open it, read only the first line, strip outer whitespace and close the stream. Empty input or a blank first line gives `""`, even if the next line contains text. If reading raises `OSError`, close the stream and let the error reach the caller.

```python
from io import StringIO

with StringIO("A\nB") as stream:
    head = stream.readline()
print(repr(head), stream.closed)
```

A context manager performs cleanup as execution leaves a `with` block, including an early return or exception. `repr` makes the newline visible. Try replacing `readline` with `read`. How much input was consumed? Why is placing `close()` after a failing read unreliable?

**Change request.** Read the first nonempty title. Add a stream that fails on its second read and predict when that error should matter.

## Reasoning about cost

Let `n` be input length. Count steps as the input grows. Examining each item once is linear work, written O(n). Comparing every pair usually takes O(n²). Halving the remaining search interval each time takes O(log n). Extra space means storage beyond the input and the required result. State any assumptions about dictionary lookups, sorting and copies. Correctness comes first. The checker measures only selected behavior. Explain performance separately.

## 9. Two receipts

**Problem.** `find_pair(costs, budget)` receives integer costs, possibly including refunds, and an integer target. Return a pair of distinct indices `(i, j)` with `i < j` and costs adding to the target. Choose the smallest finishing index `j`, then the smallest `i`. Return `None` when no pair works.

Start by trying all earlier receipts for each new receipt. Trace `[3, 1, 1, -1]` with budget 2. Both `(0, 3)` and `(1, 2)` work. The second pair finishes first. For `[1, 1, 4]` and 5, which 1 should you remember?

To improve the nested scan, ask which value would complete the pair **before** saving today's value. Use a dictionary from price to earliest index. Explain why one copy of a 5 cannot pay a budget of 10.

**Change request.** Allow purchase pairs only within the last ten receipts. What must expire?

## 10. Shortest block

**Problem.** `shortest_block(minutes, goal)` receives a list of nonnegative integers and a positive target. Return the length of the shortest consecutive block with sum at least the target. Return 0 if none works. For `[3, 0, 4, 2]` and 6, expect 2.

First check all consecutive spans. Then keep a running sum between two indices. Extend the right end. Whenever the block qualifies, record its length and try shrinking from the left. For `[0, 0, 6]`, shrinking just once misses the best answer. Why can each index leave the window only once?

**Change request.** Test a negative adjustment such as `[-1, 6]` with goal 6. Explain exactly which assumption breaks before choosing a replacement.

## 11. Locate and measure

**Problem.** `insertion_index(times, target)` receives ascending integers, possibly repeated. Return the first position with value at least the target. If every value is smaller, return `len(times)`. Use only length and indexed reads of the input. For `[1, 4, 4, 9]`, inserting 4 gives 1 and inserting 10 gives 4.

Start with candidate answer positions from 0 to the length, including both. Probe the midpoint with integer division `//` while the ends differ. A value below the target excludes that position and everything to its left. Otherwise the midpoint might be the answer. What changes each time so the interval must shrink?

Run `python check.py 11`. Compare the indexed reads at 64 and 4096 elements. Start with a linear scan, record its indexed reads and expect a budget failure. Then use binary search to discard roughly half of the remaining positions per step. On each measured search the budget is 48 reads at 64 elements and 84 reads at 4096 elements. This allows repeated midpoint reads. Record the new readings. Passing these samples alone cannot prove a logarithmic bound for all inputs. Explain why the search interval keeps shrinking.

**Change request.** Insert after all equal values. Change one comparison and show the effect on three repeated timestamps.

## 12. Bracket checker

**Problem.** `balanced(text)` should return a boolean for properly nested round and square brackets. Ignore other characters. `"[a(b)]"` works. `"([)]"` fails even though each pair has equal counts.

A stack removes the newest item first. Use a list, `.append()` and `.pop()`. Trace the stack after every character of the failing example. What must the most recent opener be when a closer arrives? Handle an empty stack before popping and leftover openers at the end.

**Change request.** Return the position of the first bad closer. Decide how to report a missing closer at the end.

## 13. Outline depth

**Problem.** A tree is `None` or a pair `(name, children)`. Each child is another tree, possibly `None`. In `height(tree)`, count the most nodes on a root-to-leaf path. `None` has height 0. A leaf has height 1. `("root", [("a", []), ("b", [])])` has height 2.

Recursion solves smaller versions of the same problem. Define the answer for an empty tree first. Draw the example and write the answer beside each child. Which child answer can extend the longest path? Distinguish the number of children from depth. Decide what to do when there are no children before calling `max`.

**Change request.** Replace recursion with a list or queue of pending work for an outline too deep for Python's call stack.

## 14. Fewest transfers

**Problem.** `hops(routes, start, end)` receives a dictionary of outbound stops. Each edge costs one hop. Return the shortest directed distance or `None` if unreachable. Missing keys have no exits. A stop is zero hops from itself, even when missing. Routes may cycle.

For `{"a": ["b", "c"], "b": ["d"], "d": ["e"], "c": ["e"]}`, start at a. The first layer contains b and c. The second contains d and e. Why might following only the first branch give the wrong distance?

A queue processes the oldest item first. The supplied `deque` supports `.append()` and `.popleft()`. Record which stops have been scheduled when they enter the queue. Try adding a return edge from d to a.

**Change request.** Return the actual path. Which single predecessor could you keep when each stop is first discovered?

## 15. Count possible schedules

**Problem.** `plans(minutes)` receives a nonnegative integer. Count ordered sequences of 2- and 3-minute sprints totaling that number. There is one empty plan for 0 and no plan for 1. Five minutes permits `[2, 3]` and `[3, 2]`.

Draw all plans for six minutes. Separate those ending with a 2 from those ending with a 3. Can any plan belong to both groups? Build a table from 0 upward, reusing counts for shorter durations. This is dynamic programming. Be careful with a negative index, which reads from the end of a Python list.

**Change request.** Add a five-minute sprint and justify your base cases again. Can you retain fewer previous counts?

## 16. Overlap two reads

**Problem.** An asynchronous function `read(label)` waits for one simulated sensor. In `pair_reads(read)`, start north and south once each, concurrently. Return a tuple in north, south order regardless of completion order. If either raises `OSError`, let the caller observe it.

Calling an `async def` function creates a coroutine. `await` waits for a result and lets other work run. Compare waiting for one call before creating the next with scheduling both through `await asyncio.gather(first(), second())`. Gather returns results in argument order as a list. The checker starts the event loop.

Each simulated read waits for both to start. If you start only one and wait for it, the checker stops that attempt after two seconds. The shared event tests overlap. The timeout only prevents an endless wait. No external calls occur.

**Change request.** What should happen to a slower outstanding task when the other fails? Describe how you would cancel it and verify cleanup. The basic exercise checks propagation of errors only.
