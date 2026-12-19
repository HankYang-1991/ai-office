#!/usr/bin/env python3
"""publish_usage.build 的快速檢查：每週額度重置後 shares 為空也要能產生合法的 usage.json。"""
import sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import publish_usage as pu

RESET = "2026-12-26T23:44:00+08:00"

class EmptyShares(unittest.TestCase):
    def setUp(self):
        self.agents = pu.load_agents()

    def check_zero(self, data):
        self.assertEqual(data["team"]["used_pct"], 0)
        team = [e for e in data["entries"] if e["agent_id"] == "team"]
        self.assertEqual(len(team), 1)
        grok = [e for e in data["entries"] if e.get("provider") == "grok-bot" and e["agent_id"] != "team"]
        self.assertTrue(grok)
        for e in grok:
            self.assertEqual(e["used"], 0)
            self.assertEqual(e["share_pct"], 0)
        ids = {e["agent_id"] for e in data["entries"]}
        for a in self.agents:
            self.assertIn(a["id"], ids)
        self.assertEqual(data["unmapped_shares"], {})

    def test_empty_shares_at_reset(self):
        self.check_zero(pu.build({"team_used_pct": 0, "reset_at": RESET, "shares": {}}, self.agents))

    def test_missing_shares_at_reset(self):
        self.check_zero(pu.build({"team_used_pct": 0, "reset_at": RESET}, self.agents))

    def test_empty_shares_with_usage_still_rejected(self):
        with self.assertRaises(SystemExit):
            pu.build({"team_used_pct": 12.5, "reset_at": RESET, "shares": {}}, self.agents)

    def test_non_object_shares_rejected(self):
        with self.assertRaises(SystemExit):
            pu.build({"team_used_pct": 0, "reset_at": RESET, "shares": []}, self.agents)

    def test_normal_shares_unchanged(self):
        d = pu.build({"team_used_pct": 20, "reset_at": RESET, "shares": {"Grok Bot": 50}}, self.agents)
        g = [e for e in d["entries"] if e["agent_id"] == "grok-bot" and e.get("provider") == "grok-bot"][0]
        self.assertEqual(g["share_pct"], 50)
        self.assertEqual(g["used"], 10)

if __name__ == "__main__":
    unittest.main()
