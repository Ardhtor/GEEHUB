#!/usr/bin/env python3
"""Regression tests for resilient, non-destructive anatomy literature retrieval."""
import importlib.util
import io
import json
import pathlib
import sys
import tempfile
import unittest
import urllib.error
from unittest import mock

MODULE_PATH = pathlib.Path(__file__).with_name("research_anatomy.py")
SPEC = importlib.util.spec_from_file_location("research_anatomy", MODULE_PATH)
research = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(research)


class Response:
    def __init__(self, payload):
        self.payload = payload

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False

    def read(self):
        return json.dumps(self.payload).encode("utf-8")


class ResearchAnatomyTests(unittest.TestCase):
    def test_retries_transient_http_failure_then_returns_json(self):
        calls = []
        def opener(request, timeout):
            calls.append(timeout)
            if len(calls) == 1:
                raise urllib.error.HTTPError(request.full_url, 503, "unavailable", {}, io.BytesIO())
            return Response({"resultList": {"result": [{"id": "123"}]}})

        delays = []
        result = research.get_json("https://example.test/search", opener=opener, sleeper=delays.append)
        self.assertEqual(result["resultList"]["result"][0]["id"], "123")
        self.assertEqual(len(calls), 2)
        self.assertEqual(delays, [0.75])

    def test_does_not_retry_permanent_http_failure(self):
        calls = []
        def opener(request, timeout):
            calls.append(timeout)
            raise urllib.error.HTTPError(request.full_url, 400, "bad request", {}, io.BytesIO())

        with self.assertRaises(urllib.error.HTTPError):
            research.get_json("https://example.test/search", opener=opener, sleeper=lambda _: None)
        self.assertEqual(len(calls), 1)

    def test_empty_retrieval_preserves_previous_evidence(self):
        with tempfile.TemporaryDirectory() as folder:
            output = pathlib.Path(folder)
            json_file = output / "ANATOMY_EVIDENCE.json"
            md_file = output / "ANATOMY_EVIDENCE.md"
            json_file.write_text("previous-json", encoding="utf-8")
            md_file.write_text("previous-markdown", encoding="utf-8")
            argv = ["research_anatomy.py", "--output-dir", folder, "--page-size", "5"]
            with mock.patch.object(sys, "argv", argv), \
                 mock.patch.object(research, "search", return_value=[]), \
                 mock.patch.object(research.time, "sleep", return_value=None):
                with self.assertRaises(SystemExit):
                    research.main()
            self.assertEqual(json_file.read_text(encoding="utf-8"), "previous-json")
            self.assertEqual(md_file.read_text(encoding="utf-8"), "previous-markdown")


if __name__ == "__main__":
    unittest.main()
