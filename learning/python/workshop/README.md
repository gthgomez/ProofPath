# ProofPath • Python workshop

Can you turn a tracker exercise into a change that works for someone else's data? Bring your work from the first 24 Python lessons. This desktop workshop starts with dictionaries and ends with two practice interviews. It uses Python 3.10 or newer with the standard library, including SQLite.

## Your first five minutes

1. Open a terminal in `learning/python/workshop`. A terminal accepts commands. The Python editor is where you change the program.
2. Run `python --version`. On Windows, `py -3` may be your Python command. On macOS and Linux, try `python3`. Use the same command throughout.
3. Run `python check.py list` and then `python check.py 1`. Expect **TODO** for the first task. This confirms the checker found your file.
4. Read [the label problem](labs.md#1-count-labels). In [learner.py](learner.py), replace the first `raise NotImplementedError` line with your own indented code. Save. Run `python check.py 1` again.
5. Change an example and predict what will happen. Explain the result to someone, then write a test that would catch a mistake you made.

**TODO** means a function is unfinished. **FIX** means a practice check failed. Read the first example in the message and reproduce it by hand. **PASS** means your saved code handled the public cases that ran. If a typo stops Python from loading a file, fix the highlighted line or the line above, then rerun. Ctrl+C stops a loop that never finishes.

The checker imports and runs the local files with your computer's permissions. Use your own trusted work. These open practice checks have no private tests, network, accounts, uploads, package installation or effect on your saved ProofPath progress. Keep personal details out of your examples.

## Choose a session

| When you are ready | Work to do | Run from this folder |
| --- | --- | --- |
| After functions | [Labs 1–5](labs.md#1-count-labels) on data and state | `python check.py 1` through `python check.py 5` |
| After errors, files and imports | [Labs 6–8](labs.md#6-a-record-at-the-boundary) on records, streams and cleanup | `python check.py 6` through `python check.py 8` |
| After loops and lists | [Labs 9–12](labs.md#9-two-receipts) on searching, windows and stacks | `python check.py 9` through `python check.py 12` |
| After nested data and call tracing | [Labs 13–15](labs.md#13-outline-depth) on trees, routes and plans | `python check.py 13` through `python check.py 15` |
| After API calls and errors | [Lab 16](labs.md#16-overlap-two-reads) on concurrent reads | `python check.py 16` |
| Before a mock | Revisit all 16 labs | `python check.py core` |
| After SQL and independent coding | [Interview A or B](interviews.md) | `python check.py mock-a` or `python check.py mock-b` |
| End of practice | Run all 22 executable exercises | `python check.py all` |

## Keep evidence of your thinking

Work through one lab at a time. Trace an example on paper, get a small case working, then try a case that could prove you wrong. Close the example before a fresh attempt. A helper can explain a symbol or ask a question. Record the help you took.

Keep a note per task with the date, task number, inputs you predicted, the smallest failing case, your repair, final command, remaining limitation and assistance used. Save your own tests next to your notes. To turn a prediction into a check, try this in a separate file in this folder.

```python
from learner import counts

assert counts([" Python ", "python"]) == {"python": 2}
```

Run that file with Python. A false statement raises `AssertionError`. A silent run here means that one prediction held. A week later, try the change request at the end of a lab in a fresh file before reviewing your solution. Have a reviewer vary it if you have already seen it. The checker still tests the original contract.

Facilitators can use the [review guide](instructor/guide.md) after the independent attempt. The accompanying reference file contains spoilers.
