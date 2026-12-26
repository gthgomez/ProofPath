"""Observe a real storage outage and restart on a throwaway local service."""

import json
import sqlite3
from contextlib import closing
from http.client import HTTPConnection
from pathlib import Path
from tempfile import TemporaryDirectory

from tracker import running


def request(port, route, *, key=None, data=None, headers=None):
    """Use a new local connection for every request, including retries."""
    options = dict(headers or {})
    if key is not None:
        options["Idempotency-Key"] = key
    if data is not None:
        options.setdefault("Content-Type", "application/json")
        if not isinstance(data, bytes):
            data = json.dumps(data).encode()
    with closing(HTTPConnection("127.0.0.1", port, timeout=4)) as client:
        client.request("GET" if data is None else "POST", route, data, options)
        response = client.getresponse()
        return response.status, json.loads(response.read())


def expect(port, route, status, body, **options):
    actual = request(port, route, **options)
    print(route, *actual)
    if actual != (status, body):
        raise RuntimeError(f"Stop the drill. Expected {(status, body)!r}")


def rehearse(path):
    first = {"topic": "python", "date": "2025-12-29", "minutes": 30}
    second = {"topic": "python", "date": "2026-01-01", "minutes": 45}
    with running(path) as port:
        expect(port, "/health", 200, {"status": "ok", "sessions": 0})
        expect(port, "/sessions", 201, {"id": 1}, key="first", data=first)
        print("Hold a real exclusive lock inside the temporary database.")
        with closing(sqlite3.connect(path)) as lock:
            lock.execute("BEGIN EXCLUSIVE")
            try:
                expect(port, "/health", 503, {"error": "storage_unavailable"})
                expect(port, "/sessions", 503, {"error": "storage_unavailable"}, key="second", data=second)
            finally:
                lock.rollback()
        print("Lock released. Confirm the unsuccessful write left no row.")
        expect(port, "/health", 200, {"status": "ok", "sessions": 1})
        expect(port, "/sessions", 201, {"id": 2}, key="second", data=second)
    print("Start a fresh server on the same file and replay the last request.")
    with running(path) as port:
        expect(port, "/sessions", 200, {"id": 2}, key="second", data=second)
        expect(port, "/health", 200, {"status": "ok", "sessions": 2})
        print("Storage recovered. Inspect the weekly report separately.")
        status, rows = request(port, "/weekly")
        if status != 200:
            raise RuntimeError(f"Unexpected report status {status}")
        print("/weekly", status, rows)


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        rehearse(Path(folder) / "drill.db")
