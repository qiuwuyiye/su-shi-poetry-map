"""Regression tests for the layered poetry location index."""

from __future__ import annotations

import sys
import unittest
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from build_place_index import (  # noqa: E402
    AMBIGUOUS_IN_BODY,
    body_alias_allowed,
    evidence_snippet,
    gazetteer,
    relation_for_title,
    title_alias_allowed,
)


class GazetteerTests(unittest.TestCase):
    def test_aliases_have_one_owner(self) -> None:
        aliases = [
            alias
            for place in gazetteer()
            for alias in place["aliases"]
        ]
        duplicates = [alias for alias, count in Counter(aliases).items() if count > 1]
        self.assertEqual(duplicates, [])

    def test_landmarks_are_more_precise_than_cities(self) -> None:
        records = gazetteer()
        cities = [place for place in records if place["level"] == "city"]
        landmarks = [place for place in records if place["level"] == "landmark"]
        natural_areas = [place for place in records if place["level"] == "natural_area"]
        self.assertGreaterEqual(len(landmarks) + len(natural_areas), 20)
        self.assertTrue(all(place["accuracy_m"] >= 10_000 for place in cities))
        self.assertTrue(all(place["accuracy_m"] <= 1_500 for place in landmarks))
        self.assertTrue(all(place["accuracy_m"] > 1_500 for place in natural_areas))

    def test_specialized_landmark_owns_alias(self) -> None:
        owners = {
            alias: place["id"]
            for place in gazetteer()
            for alias in place["aliases"]
        }
        self.assertEqual(owners["赤鼻矶"], "chibi_huangzhou")
        self.assertEqual(owners["黄鹤楼"], "yellow_crane_tower")
        self.assertNotIn("赤鼻矶", next(
            place["aliases"] for place in gazetteer() if place["id"] == "huangzhou"
        ))

    def test_ambiguous_body_aliases_are_explicit(self) -> None:
        self.assertIn("常山", AMBIGUOUS_IN_BODY)
        self.assertIn("南海", AMBIGUOUS_IN_BODY)


class EvidenceTests(unittest.TestCase):
    def test_title_cue_marks_possible_writing_place(self) -> None:
        title = "宿黄州定慧院"
        start = title.index("黄州")
        self.assertEqual(
            relation_for_title(title, start, start + len("黄州")),
            "possible_writing_place",
        )

    def test_plain_title_is_subject_place(self) -> None:
        title = "黄州春日杂书"
        self.assertEqual(
            relation_for_title(title, 0, len("黄州")),
            "subject_place",
        )

    def test_evidence_snippet_keeps_match(self) -> None:
        text = "甲" * 40 + "黄鹤楼" + "乙" * 40
        start = text.index("黄鹤楼")
        snippet = evidence_snippet(text, start, start + len("黄鹤楼"), radius=8)
        self.assertIn("黄鹤楼", snippet)
        self.assertTrue(snippet.startswith("…"))
        self.assertTrue(snippet.endswith("…"))

    def test_tune_names_are_not_place_evidence(self) -> None:
        self.assertFalse(title_alias_allowed("八声甘州·对潇潇暮雨", "甘州"))
        self.assertFalse(title_alias_allowed("扬州慢·淮左名都", "扬州"))
        self.assertFalse(title_alias_allowed("凉州词二首", "凉州"))
        self.assertTrue(title_alias_allowed("夜宿甘州", "甘州"))
        self.assertFalse(title_alias_allowed("醉蓬莱·渐亭皋叶下", "蓬莱"))

    def test_expanded_gazetteer_size(self) -> None:
        records = gazetteer()
        self.assertGreaterEqual(len(records), 190)
        ids = {place["id"] for place in records}
        for expected in ("luzhou_sc", "huaian", "jizhou_jx", "west_lake", "yuelu_mountain"):
            self.assertIn(expected, ids)


class BodyDisambiguationTests(unittest.TestCase):
    def _allowed(self, text: str, alias: str) -> bool:
        start = text.index(alias)
        return body_alias_allowed(text, alias, start, start + len(alias))

    def test_peng_lai_fairy_isle_rejected(self) -> None:
        self.assertFalse(self._allowed("愿乘风直上蓬莱仙山，求仙访道不知归", "蓬莱"))
        self.assertFalse(self._allowed("沧海桑田，蓬莱水浅清浅", "蓬莱"))

    def test_peng_lai_pavilion_accepted(self) -> None:
        self.assertTrue(self._allowed("登蓬莱阁，望海市蜃楼出没云表", "蓬莱"))
        self.assertTrue(self._allowed("登州蓬莱阁上独坐，看潮生", "蓬莱"))

    def test_yunzhong_cloud_metaphor_rejected(self) -> None:
        self.assertFalse(self._allowed("遥瞻帝阙五云中，礼乐日跻三代盛", "云中"))
        self.assertFalse(self._allowed("白云中有人家，鸡犬声相闻", "云中"))

    def test_yunzhong_frontier_accepted(self) -> None:
        self.assertTrue(self._allowed("送人赴云中，雁门关外朔风寒", "云中"))

    def test_taishan_idiom_rejected(self) -> None:
        self.assertFalse(self._allowed("人固有一死，或重于泰山或轻于鸿毛", "泰山"))
        self.assertTrue(self._allowed("登泰山而小天下，绝顶览众山", "泰山"))


if __name__ == "__main__":
    unittest.main()
