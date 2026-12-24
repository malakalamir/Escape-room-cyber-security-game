"""Use synthetic responses. No test requires a Google key."""

import http.client
import threading
from backend import server

import io, json, unittest
from email.message import Message
from unittest.mock import patch
from backend import reputation as rep


class Response(io.BytesIO):
    status = 200
    headers = Message()
    headers["Content-Type"] = "application/json"

    def __init__(self, data):
        super().__init__(json.dumps(data).encode())


@patch("backend.reputation.urlopen")
class LookupTests(unittest.TestCase):
    def setUp(self):
        rep.cache.clear()
        self.url = "https://training.example/"

    def test_match_is_cached(self, request):
        request.return_value = Response(
            {
                "threats": [{"threatTypes": ["SOCIAL_ENGINEERING"]}],
                "cacheDuration": "30s",
            }
        )
        self.assertEqual(rep.lookup(self.url, "dummy"), (True, False))
        self.assertEqual(rep.lookup(self.url, "dummy"), (True, True))
        self.assertEqual(request.call_count, 1)
        self.assertEqual(request.call_args.args[0].host, "safebrowsing.googleapis.com")

    def test_empty_v5_uses_v4(self, request):
        request.side_effect = [Response({}), Response({})]
        self.assertEqual(rep.lookup(self.url, "dummy"), (False, False))
        self.assertEqual(request.call_count, 2)

    def test_failed_lookup_is_not_a_negative(self, request):
        request.side_effect = TimeoutError()
        with self.assertRaises(TimeoutError):
            rep.lookup(self.url, "dummy")
        self.assertFalse(rep.cache)

    def test_invalid_replies(self, request):
        request.side_effect = [
            Response({"threats": "bad"}),
            Response({"unexpected": True}),
        ]
        with self.assertRaises(rep.ReplyError):
            rep.lookup(self.url, "dummy")

    def test_no_match(self, request):
        request.return_value = Response({"cacheDuration": "20s"})
        self.assertEqual(rep.lookup(self.url, "dummy"), (False, False))


class LocalServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Local)
        cls.httpd.api_key = "test-only"
        cls.worker = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.worker.start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        cls.worker.join()

    def send(self, url, origin=server.ORIGIN):
        conn = http.client.HTTPConnection(*self.httpd.server_address, timeout=3)
        try:
            conn.request(
                "POST",
                "/lookup",
                json.dumps({"url": url}),
                {
                    "Host": server.HOST,
                    "Content-Type": "application/json",
                    "Origin": origin,
                },
            )
            response = conn.getresponse()
            return response.status, response.read()
        finally:
            conn.close()

    @patch("backend.server.lookup")
    def test_origin_check(self, lookup):
        self.assertEqual(
            self.send("https://www.google.com/", "https://other.example")[0], 403
        )
        lookup.assert_not_called()

    @patch("backend.server.lookup")
    def test_restricted_input_never_reaches_provider(self, lookup):
        for url in [
            "https://localhost/",
            "https://127.0.0.1",
            "https://team.example",
            "https://www.google.com/?a=b",
            "https://www.google.com/#secret",
            "https://user@www.google.com/",
        ]:
            self.assertEqual(self.send(url)[0], 400)
        lookup.assert_not_called()

    @patch("backend.server.lookup", side_effect=TimeoutError())
    def test_unavailable(self, lookup):
        status, body = self.send("https://www.google.com/")
        self.assertEqual(status, 503)
        self.assertNotIn("hit", json.loads(body))

    @patch("backend.server.lookup", return_value=(True, False))
    def test_hit_response(self, lookup):
        status, body = self.send("https://www.google.com/")
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(body), {"hit": True, "cached": False})
