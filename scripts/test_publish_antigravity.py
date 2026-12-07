import unittest, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import publish_antigravity as pa

SAMPLE = (
    "Gemini Models\tWeekly Limit Remaining\t96%\t2026-12-13T18:21:22Z\n"
    "Gemini Models\tFive Hour Limit Remaining\t98%\t2026-12-07T18:07:44Z\n"
    "Claude and GPT models\tWeekly Limit Remaining\t100%\t1970-01-01T00:00:00Z\n"
    "Claude and GPT models\tFive Hour Limit Remaining\t100%\t1970-01-01T00:00:00Z\n"
)


class T(unittest.TestCase):
    def test_parse(self):
        d = pa.parse_usage(SAMPLE)
        self.assertEqual(d["gemini"]["weekly_left_pct"], 96)
        self.assertEqual(d["gemini"]["weekly_reset"], "2026-12-14T02:21:22+08:00")
        self.assertEqual(d["gemini"]["five_hour_left_pct"], 98)
        self.assertIsNone(d["claude_gpt"]["weekly_reset"])
        self.assertEqual(d["claude_gpt"]["five_hour_left_pct"], 100)

    def test_missing_group_rejected(self):
        with self.assertRaises(ValueError):
            pa.parse_usage("\n".join(SAMPLE.splitlines()[:2]))

    def test_garbage_rejected(self):
        with self.assertRaises(ValueError):
            pa.parse_usage("error: not logged in")


if __name__ == "__main__":
    unittest.main()
