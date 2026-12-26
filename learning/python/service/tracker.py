"""Local Study Tracker lab. Standard library, loopback, disposable data only."""

import json
import re
import sqlite3
from contextlib import closing, contextmanager
from datetime import date
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread


def distinct_fields(pairs):
    fields = dict(pairs)
    if len(fields) != len(pairs):
        raise ValueError("Duplicate JSON field")
    return fields


def validate(body):
    """Normalize a narrow event contract before writing anything."""
    if type(body) is not dict or set(body) != {"topic", "date", "minutes"}:
        raise ValueError("Invalid session fields")
    topic, day, minutes = body["topic"], body["date"], body["minutes"]
    if not isinstance(topic, str) or not re.fullmatch(r"[a-z][a-z0-9-]{0,39}", topic):
        raise ValueError("Expected a lowercase topic slug")
    if not isinstance(day, str) or date.fromisoformat(day).isoformat() != day:
        raise ValueError("Expected YYYY-MM-DD")
    if type(minutes) is not int or not 1 <= minutes <= 1440:
        raise ValueError("Minutes must be a positive whole number up to 1440")
    return topic, day, minutes


def record(db, key, values):
    """One committed session per key. The response is sent only after commit."""
    with db:
        write = db.execute(
            "INSERT INTO sessions (event_key, topic, day, minutes) VALUES (?, ?, ?, ?) "
            "ON CONFLICT(event_key) DO NOTHING",
            (key, *values),
        )
        row = db.execute(
            "SELECT id, topic, day, minutes FROM sessions WHERE event_key = ?", (key,)
        ).fetchone()
        if row[1:] != values:
            return 409, {"error": "key_conflict"}
        return (201 if write.rowcount else 200), {"id": row[0]}


def weekly(db, label):
    totals = {}
    for topic, day, minutes in db.execute("SELECT topic, day, minutes FROM sessions"):
        key = (label(date.fromisoformat(day)), topic)
        count, total = totals.get(key, (0, 0))
        totals[key] = count + 1, total + minutes
    return [
        {"week": week, "topic": topic, "sessionCount": count, "totalMinutes": total}
        for (week, topic), (count, total) in sorted(totals.items())
    ]


class Handler(BaseHTTPRequestHandler):
    # One request per connection keeps this small training server predictable.
    timeout = 3

    def log_message(self, *args):
        # Never log URLs supplied by clients, request keys, or raw bodies.
        pass

    def respond(self, status, data):
        encoded = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)
        if self.server.trace:
            route = self.path if self.path in ("/sessions", "/health", "/weekly") else "unknown"
            print(json.dumps({"method": self.command, "route": route, "status": status}), flush=True)

    def dispatch(self):
        host = f"127.0.0.1:{self.server.server_port}"
        if self.headers.get_all("Host") != [host] or "Origin" in self.headers:
            return 403, {"error": "local_client_only"}
        if (self.command, self.path) not in {
            ("GET", "/health"), ("GET", "/weekly"), ("POST", "/sessions")
        }:
            return 404, {"error": "unknown_route"}
        if self.command == "POST":
            if self.headers.get_content_type() != "application/json":
                return 415, {"error": "expected_json"}
            sizes = self.headers.get_all("Content-Length", [])
            if "Transfer-Encoding" in self.headers or len(sizes) != 1 or not re.fullmatch(r"[0-9]+", sizes[0]):
                return 400, {"error": "invalid_length"}
            if len(sizes[0]) > 4 or int(sizes[0]) > 2048:
                return 413, {"error": "too_large"}
            keys = self.headers.get_all("Idempotency-Key", [])
            if len(keys) != 1 or not re.fullmatch(r"[A-Za-z0-9_-]{1,64}", keys[0]):
                return 400, {"error": "invalid_key"}
            try:
                body = self.rfile.read(int(sizes[0]))
                if len(body) != int(sizes[0]):
                    raise ValueError("Incomplete body")
                values = validate(json.loads(body.decode("utf-8"), object_pairs_hook=distinct_fields))
            except (ValueError, RecursionError):
                return 400, {"error": "invalid_session"}

        # Open only an existing database. Missing or locked storage must not
        # silently become an empty, apparently healthy service.
        try:
            with closing(sqlite3.connect(self.server.database_uri, uri=True, timeout=0.1)) as db:
                if self.path == "/sessions":
                    return record(db, keys[0], values)
                if self.path == "/health":
                    count = db.execute("SELECT count(*) FROM sessions").fetchone()[0]
                    return 200, {"status": "ok", "sessions": count}
                return 200, weekly(db, self.server.label)
        except sqlite3.Error:
            return 503, {"error": "storage_unavailable"}

    def do_GET(self):
        self.respond(*self.dispatch())

    do_POST = do_GET


@contextmanager
def running(path, label=None, trace=False):
    """Start one server on a random loopback port, then close it on every exit."""
    if label is None:
        from learner import week_label
        label = week_label
    with closing(sqlite3.connect(path)) as db:
        db.execute(
            "CREATE TABLE IF NOT EXISTS sessions ("
            "id INTEGER PRIMARY KEY, event_key TEXT NOT NULL UNIQUE, "
            "topic TEXT NOT NULL, day TEXT NOT NULL, minutes INTEGER NOT NULL)"
        )
    with HTTPServer(("127.0.0.1", 0), Handler) as server:
        server.database_uri = Path(path).resolve().as_uri() + "?mode=rw"
        server.label = label
        server.trace = trace
        thread = Thread(target=server.serve_forever, kwargs={"poll_interval": 0.02})
        thread.start()
        try:
            yield server.server_port
        finally:
            server.shutdown()
            thread.join()


if __name__ == "__main__":
    with TemporaryDirectory() as folder, running(Path(folder) / "lab.db", trace=True) as port:
        print(f"Study Tracker is listening on 127.0.0.1:{port}", flush=True)
        input("Press Enter to stop and discard this lab database.\n")
