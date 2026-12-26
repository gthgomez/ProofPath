"""Synthetic controls for the scorer. No student records."""
import unittest
from datetime import date
from review import review, study

AS_OF = date(2026,12,25)


def sample(task, artifact, day, **overrides):
    return [dict(dict(skill="python", task=task, artifact=artifact,
                      day=day, reviewer=who, help="solo", score="2",
                      critical="no", fresh="yes", learned=""), **overrides)
            for who in ("r1","r2")]


def visit(slot, **changes):
    return dict(dict(slot=slot, arm="candidate", consent="yes", day="2026-12-18",
                     initial="pass", ai="no", hint="no", explanation="yes",
                     counterexample="yes", return_day="", delayed="",
                     delayed_ai="", delayed_hint=""), **changes)


A = sample("one","x","2026-12-12")
B = sample("two","y","2026-12-14")


class Control(unittest.TestCase):
    def test_rated_pair(self):
        result = review(B + A, AS_OF)
        self.assertEqual(len(result),9)
        self.assertEqual(result["python"]["status"], "two samples recorded")
        self.assertEqual(result["backend"]["status"],"evidence needed")

    def test_coached_and_rerun(self):
        for help_used in ("coach","ai","both"):
            old = sample("two","z","2026-12-11",help=help_used)
            self.assertEqual(review(A + B + old, AS_OF)["python"]["reviewed_solo"],1)
            self.assertEqual(review(old + B + A, AS_OF)["python"]["reviewed_solo"],1)
            self.assertEqual(review(A + sample("three","c","2026-12-13",help=help_used),AS_OF)["python"]["assisted"],1)

    def test_double_label_and_repeated_reviewer(self):
        for bad in [sample("renamed","x","2026-12-15"), A[:1]]:
            with self.assertRaises(ValueError):
                review(A + bad,AS_OF)

    def test_disagreement_and_single_rater(self):
        self.assertEqual(review(A+B[:1],AS_OF)["python"]["reviewed_solo"],1)
        conflict = B[:1] + [dict(B[1],score="1")]
        self.assertEqual(review(A+conflict,AS_OF)["python"]["status"],"review disagreement")

    def test_critical(self):
        lost = sample("loss","z","2026-12-18",critical="yes")
        self.assertIn("reassess",review(A+B+lost,AS_OF)["python"]["status"])
        fresh = sample("new","p","2026-12-20")+sample("other","q","2026-12-21")
        self.assertEqual(review(A+B+lost+fresh,AS_OF)["python"]["status"],"two samples recorded")

    def test_gap(self):
        with self.assertRaises(ValueError):
            review(sample("delay","x","2026-12-22",skill="retention",learned="2026-12-16"),AS_OF)

    def test_missing_visits_in_same_cohort(self):
        done = visit("B",return_day="2026-12-25",delayed="pass",delayed_hint="no",delayed_ai="no")
        out=study([visit("A"), done, visit("C",day="2026-12-19",hint="yes")],AS_OF)
        self.assertEqual(out["candidate"]["day7_rate"],.5)
        self.assertEqual(out["candidate"]["observed_rate"],1)
        self.assertEqual(out["candidate"]["first_rate"],2/3)
        self.assertEqual(out["candidate"]["pending"],1)
        self.assertIsNone(out["baseline"]["day7_rate"])

    def test_help_at_return(self):
        assisted = visit("A",return_day="2026-12-25",delayed="pass",delayed_hint="no",delayed_ai="yes")
        self.assertEqual(study([assisted],AS_OF)["candidate"]["delayed_solo"],0)

    def test_bad_visits(self):
        for rows in [[visit("a",consent="no")], [visit("a"),visit("a")],
                     [visit("a",return_day="2026-12-24")], [visit("a",delayed="pass")]]:
            with self.assertRaises(ValueError):
                study(rows,AS_OF)


if __name__ == "__main__":
    unittest.main()
