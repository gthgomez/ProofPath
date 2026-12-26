"""Exercise a trusted learner CLI in a temporary store, one process per request."""

import argparse
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory


def checked_run(script, store, args, expected, code=0):
    """Require exact JSON values. In particular True and 1 are different."""
    run = subprocess.run(
        [sys.executable, "-B", str(script), str(store), *args],
        cwd=store.parent, capture_output=True, encoding="utf-8", timeout=8
    )
    lines = run.stdout.splitlines()
    label = f"{script.name} {store.name} {' '.join(args)}"
    if run.returncode != code or len(lines) != 1:
        raise ValueError(f"{label} expected status {code} and one output line, "
                         f"got {run.returncode} and {len(lines)} lines. {run.stderr[:250]}")
    def unique(pairs):
        result = dict(pairs)
        if len(result) != len(pairs):
            raise ValueError(f"{label} returned repeated JSON keys")
        return result
    data = json.loads(lines[0], object_pairs_hook=unique)
    if json.dumps(data, sort_keys=True) != json.dumps(expected, sort_keys=True):
        raise ValueError(f"{label} expected {expected!r}, received {data!r}")


def check(script, previous=None, release=1):
    if previous and release == 1:
        raise ValueError("Use --previous only with --release 2.")
    old = previous or script
    if release == 2 and (not previous or old.samefile(script) or old.read_bytes() == script.read_bytes()):
        raise ValueError("Supply a separate earlier desk.py for the rollback check.")
    with TemporaryDirectory(prefix="desk practice ") as tmp:
        a, b = Path(tmp)/"one store.db", Path(tmp)/"another.db"
        saved, repeat = {"result": "saved"}, {"result": "repeat"}
        checked_run(old, a, ["totals"], {})
        checked_run(old, a, ["receive", "a1", "cables", "3"], saved)
        checked_run(script, a, ["receive", "a1", "cables", "003"], repeat)
        checked_run(script, a, ["totals"], {"cables": 3})
        for item, amount in [("cables", "4"), ("wire", "3")]:
            checked_run(script, a, ["receive", "a1", item, amount], {"error": "conflict"}, 2)
            checked_run(script, a, ["totals"], {"cables": 3})
        for value in ["0", "-1", "+2", "1.5", "10001", "１２", "1_2", "two", " 4", ""]:
            checked_run(script, a, ["receive", "e2", "cables", value], {"error": "quantity"}, 2)
            checked_run(script, a, ["totals"], {"cables": 3})
        checked_run(script, a, ["receive", "a1", "wire", "0"], {"error": "quantity"}, 2)
        checked_run(script, a, ["receive", "e2", "cables", "10000"], saved)
        checked_run(script, a, ["receive", "A1", "Cables", "1"], saved)
        expected = {"cables": 10003, "Cables": 1}
        checked_run(script, b, ["totals"], {})
        checked_run(script, b, ["receive", "a1", "wire", "7"], saved)
        checked_run(script, b, ["totals"], {"wire": 7})
        checked_run(script, a, ["totals"], expected)
        if release == 2:
            for key in ["cables", "Cables", "wire"]:
                checked_run(script, a, ["count", key], {key: expected.get(key, 0)})
            checked_run(script, b, ["count", "wire"], {"wire": 7})
            checked_run(old, a, ["totals"], expected)
            checked_run(old, a, ["receive", "e2", "cables", "10000"], repeat)
            checked_run(old, a, ["receive", "day-3", "cables", "2"], saved)
            checked_run(script, a, ["count", "cables"], {"cables": 10005})
            checked_run(script, a, ["totals"], {"cables": 10005, "Cables": 1})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("script", type=Path)
    parser.add_argument("--release", type=int, choices=[1, 2], default=1)
    parser.add_argument("--previous", type=Path)
    options = parser.parse_args()
    try:
        check(options.script.resolve(strict=True),
              options.previous.resolve(strict=True) if options.previous else None, options.release)
    except (ValueError, OSError, subprocess.TimeoutExpired) as problem:
        sys.exit(f"Review this case. {problem}")
    print(f"Release {options.release} practice checks passed. Ask for a new reviewer case.")
