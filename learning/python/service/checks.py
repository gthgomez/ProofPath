"""Run against learner.py by default. An intentional defect starts red."""

import sqlite3
import sys
import unittest
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

from drill import request
from tracker import running

SAMPLE = {"topic": "python", "date": "2025-12-29", "minutes": 30}


class ServiceChecks(unittest.TestCase):
    maxDiff = None
    label = None

    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.db = Path(folder.name) / "test.db"

    def test_week_at_new_year(self):
        with running(self.db, self.label) as port:
            for key, body in [
                ("a", SAMPLE),
                ("b", dict(SAMPLE, date="2026-01-01", minutes=45)),
                ("c", dict(SAMPLE, topic="art", minutes=11)),
                ("d", dict(SAMPLE, date="2026-01-05", minutes=6)),
                ("e", dict(SAMPLE, date="2015-12-31", minutes=12)),
                ("f", dict(SAMPLE, date="2016-01-03", minutes=7)),
                ("g", dict(SAMPLE, date="2016-01-04", minutes=4)),
            ]:
                self.assertEqual(request(port, "/sessions", key=key, data=body)[0], 201)
            self.assertEqual(request(port, "/weekly"), (200, [
                {"week": "2015-W53", "topic": "python", "sessionCount": 2, "totalMinutes": 19},
                {"week": "2016-W01", "topic": "python", "sessionCount": 1, "totalMinutes": 4},
                {"week": "2026-W01", "topic": "art", "sessionCount": 1, "totalMinutes": 11},
                {"week": "2026-W01", "topic": "python", "sessionCount": 2, "totalMinutes": 75},
                {"week": "2026-W02", "topic": "python", "sessionCount": 1, "totalMinutes": 6},
            ]))

    def test_restart_replay_and_conflict(self):
        with running(self.db, self.label) as port:
            result = request(port, "/sessions", key="lesson-1", data=SAMPLE)
            self.assertEqual(result, (201, {"id": 1}))
        with running(self.db, self.label) as port:
            self.assertEqual(request(port, "/sessions", key="lesson-1", data=SAMPLE), (200, {"id": 1}))
            changed = dict(SAMPLE, minutes=31)
            self.assertEqual(request(port, "/sessions", key="lesson-1", data=changed),
                             (409, {"error": "key_conflict"}))
            self.assertEqual(request(port, "/health"), (200, {"status": "ok", "sessions": 1}))
            self.assertEqual(request(port, "/weekly")[1][0]["totalMinutes"], 30)

    def test_two_clients_one_write(self):
        with running(self.db, self.label) as port, ThreadPoolExecutor(max_workers=2) as pool:
            futures = [pool.submit(request, port, "/sessions", key="race", data=SAMPLE) for _ in range(2)]
            replies = [f.result(timeout=5) for f in futures]
            self.assertCountEqual(replies, [(201, {"id": 1}), (200, {"id": 1})])
            self.assertEqual(request(port, "/health")[1]["sessions"], 1)

    def test_reject_malformed_sessions_without_writing(self):
        with running(self.db, self.label) as port:
            for data in [
                b'{"topic":"x","date":"2025-12-01","minutes":5,"minutes":7}',
                b"{", [], {}, dict(SAMPLE, topic=" "), dict(SAMPLE, extra=5),
                dict(SAMPLE, minutes=True), dict(SAMPLE, minutes=0), dict(SAMPLE, minutes=1441),
                dict(SAMPLE, date="2026-02-30"), dict(SAMPLE, date="20260101"),
            ]:
                with self.subTest(data=data):
                    self.assertEqual(request(port, "/sessions", key="reject", data=data)[0], 400)
            self.assertEqual(request(port, "/sessions", data=SAMPLE)[0], 400)
            self.assertEqual(request(port, "/sessions", key="large", data=b" " * 2049)[0], 413)
            self.assertEqual(request(port, "/sessions", key="text", data=SAMPLE,
                                     headers={"Content-Type": "text/plain"})[0], 415)
            self.assertEqual(request(port, "/health")[1]["sessions"], 0)

    def test_unknown_route_and_origin(self):
        with running(self.db, self.label) as port:
            self.assertEqual(request(port, "/report")[0], 404)
            self.assertEqual(request(port, "/health", headers={"Origin": "null"})[0], 403)
            self.assertEqual(request(port, "/health", headers={"Host": "another.example"})[0], 403)

    def test_locked_database_then_recovery(self):
        with running(self.db, self.label) as port:
            with closing(sqlite3.connect(self.db)) as lock:
                lock.execute("BEGIN EXCLUSIVE")
                try:
                    for route, options in [("/weekly", {}), ("/health", {}),
                                           ("/sessions", dict(key="safe", data=SAMPLE))]:
                        self.assertEqual(request(port, route, **options), (503, {"error": "storage_unavailable"}))
                finally:
                    lock.rollback()
            self.assertEqual(request(port, "/health")[1]["sessions"], 0)
            self.assertEqual(request(port, "/sessions", key="safe", data=SAMPLE)[0], 201)
            self.assertEqual(request(port, "/sessions", key="safe", data=SAMPLE)[0], 200)
            self.assertEqual(request(port, "/health")[1]["sessions"], 1)


if __name__ == "__main__":
    if "--reference" in sys.argv:
        sys.argv.remove("--reference")
        from instructor.reference import week_label
        ServiceChecks.label = staticmethod(week_label)
        print("Instructor reference selected. This run does not assess learner.py.", flush=True)
    else:
        print("Assessing learner.py", flush=True)
    unittest.main(verbosity=2)
