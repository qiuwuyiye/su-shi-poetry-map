"""API compatibility tests for the released (pre-enrichment) database schema."""

from __future__ import annotations

import gzip
import json
import sqlite3
import sys
import tempfile
import threading
import unittest
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import serve_demo  # noqa: E402


class OldSchemaApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "old.db"
        with sqlite3.connect(self.db_path) as db:
            db.executescript(
                """
                CREATE TABLE poems (
                  id TEXT PRIMARY KEY, title TEXT, author TEXT, dynasty TEXT,
                  dynasty_raw TEXT, genre TEXT, body TEXT, source TEXT,
                  canonical INTEGER
                );
                CREATE TABLE places (
                  id TEXT PRIMARY KEY, historical_name TEXT, modern_name TEXT,
                  lat REAL, lng REAL, aliases TEXT
                );
                CREATE TABLE poem_places (
                  poem_id TEXT, place_id TEXT, method TEXT, confidence TEXT,
                  evidence TEXT, PRIMARY KEY (poem_id, place_id)
                );
                CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT);
                INSERT INTO poems VALUES
                  ('p1', '长安春', '甲', 'tang', '唐', 'shi', '春风', 'fixture', 1);
                INSERT INTO places VALUES
                  ('changan', '长安', '陕西西安', 34.3, 108.9, '["长安"]');
                INSERT INTO poem_places VALUES
                  ('p1', 'changan', 'title_explicit', 'high', '题目出现长安');
                """
            )
        self.original_db = serve_demo.CORPUS_DB
        serve_demo.CORPUS_DB = self.db_path
        serve_demo.DemoHandler.schema_columns = {}
        handler = partial(serve_demo.DemoHandler, directory=self.temp_dir.name)
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base = f"http://127.0.0.1:{self.server.server_port}"

    def tearDown(self) -> None:
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=2)
        serve_demo.CORPUS_DB = self.original_db
        serve_demo.DemoHandler.schema_columns = {}
        self.temp_dir.cleanup()

    def get_json(self, path: str) -> dict:
        with urlopen(f"{self.base}{path}", timeout=2) as response:
            return json.load(response)

    def test_enrichment_can_load_compressed_or_plain(self) -> None:
        path = Path(self.temp_dir.name) / "enriched-poems.json"
        data = json.dumps({"poems": ["明月几时有"] * 100}).encode()
        path.write_bytes(data)
        url = f"{self.base}/{path.name}"
        with urlopen(Request(url, headers={"Accept-Encoding": "br, gzip"}), timeout=2) as response:
            self.assertEqual(response.headers["Content-Encoding"], "gzip")
            self.assertEqual(response.headers["Vary"], "Accept-Encoding")
            self.assertLess(int(response.headers["Content-Length"]), len(data))
            self.assertEqual(gzip.decompress(response.read()), data)
        with urlopen(url, timeout=2) as response:
            self.assertIsNone(response.headers.get("Content-Encoding"))
            self.assertEqual(response.read(), data)

    def test_old_schema_places_get_safe_defaults(self) -> None:
        place = self.get_json("/api/places?dynasty=tang")["items"][0]
        self.assertEqual(place["level"], "city")
        self.assertEqual(place["accuracy_m"], 15000)
        self.assertEqual(place["title_count"], 1)
        self.assertEqual(place["mention_count"], 0)

    def test_old_schema_poem_gets_relation_defaults(self) -> None:
        poem = self.get_json("/api/poems?place_id=changan")["items"][0]
        self.assertEqual(poem["place_relation"], "subject_place")
        self.assertEqual(poem["place_source_field"], "title")
        self.assertEqual(poem["place_confidence"], "high")


if __name__ == "__main__":
    unittest.main()
