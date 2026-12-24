"""Serve only the built game and its same-origin lookup route."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import json
from threading import Lock
from .reputation import diagnosis, lookup

lookup_lock = Lock()
PAGE = Path(__file__).resolve().parents[1] / "dist" / "index.html"


def game_page():
    return PAGE.read_bytes().replace(
        b'<html lang="en">', b'<html lang="en" data-lookup="ready">', 1
    )


HOST = "127.0.0.1:8747"
ORIGIN = "http://" + HOST


class Local(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, code, body=b"", kind="application/json"):
        self.send_response(code)
        for key, value in {
            "Content-Type": kind,
            "Content-Length": str(len(body)),
            "Cache-Control": "no-store",
            "X-Frame-Options": "DENY",
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
        }.items():
            self.send_header(key, value)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.headers.get("Host") != HOST or self.path != "/":
            return self.reply(404)
        self.reply(200, game_page(), "text/html; charset=utf-8")

    def do_POST(self):
        if (
            self.headers.get("Host") != HOST
            or self.headers.get("Origin") != ORIGIN
            or self.path != "/lookup"
            or self.headers.get_content_type() != "application/json"
        ):
            return self.reply(403)
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 8192:
                raise ValueError()
            url = json.loads(self.rfile.read(length))["url"]
            u = urlsplit(url)
            if (
                len(url) > 4096
                or u.scheme not in ("http", "https")
                or not u.hostname
                or u.username is not None
                or u.query
                or u.fragment
            ):
                raise ValueError()
        except Exception:
            return self.reply(400)
        try:
            host = u.hostname.rstrip(".").lower()
            if (
                "." not in host
                or host.replace(".", "").isdigit()
                or ":" in host
                or host.split(".")[-1]
                in {
                    "example",
                    "internal",
                    "localhost",
                    "local",
                    "invalid",
                    "test",
                    "home",
                    "arpa",
                    "lan",
                }
            ):
                return self.reply(400)
            with lookup_lock:
                result, cached = lookup(url, self.server.api_key)
        except Exception as exc:
            message = diagnosis(exc)
            print("LOOKUP:", message, flush=True)
            return self.reply(503, json.dumps({"error": message}).encode())
        self.reply(200, json.dumps({"hit": result, "cached": cached}).encode())
