"""Google client. The submitted URL is data, never the request destination."""

from urllib.parse import urlencode
from urllib.request import urlopen, Request
from time import monotonic
from hashlib import sha256
import json, ssl
from urllib.error import HTTPError, URLError


class ReplyError(Exception):
    pass


def diagnosis(exc):
    if isinstance(exc, ReplyError):
        return str(exc)

    if isinstance(exc, HTTPError):
        try:
            details = json.loads(exc.read()).get("error", {}).get("details", [])
            reasons = [d.get("reason") for d in details if isinstance(d, dict)]
        except Exception:
            reasons = []
        hints = {
            "API_KEY_INVALID": "Key rejected. Copy the key value again from Google Cloud Credentials.",
            "API_KEY_SERVICE_BLOCKED": "Key restrictions block Safe Browsing. Allow Safe Browsing API for this key.",
            "SERVICE_DISABLED": "Enable Safe Browsing API in the same project as this key.",
            "API_KEY_IP_ADDRESS_BLOCKED": "Your current public IP is outside the allowed IP list.",
            "API_KEY_HTTP_REFERRER_BLOCKED": "A website restriction blocked this Python server. Use a server key.",
            "API_KEY_EXPIRED": "This key has expired. Use a current key.",
        }
        for reason in reasons:
            if reason in hints:
                return reason + " - " + hints[reason]
        return (
            "HTTP "
            + str(exc.code)
            + " - "
            + {
                400: "Request rejected. Verify the key value and URL.",
                401: "Authentication failed. Verify the key.",
                403: "Access denied. Check the project, Safe Browsing API status and key restrictions.",
                429: "Quota reached. Wait and check Google Cloud quotas.",
            }.get(exc.code, "Google lookup failed. Retry later.")
        )
    cause = getattr(exc, "reason", exc)
    if isinstance(cause, ssl.SSLError):
        return "TLS - Certificate or secure connection failed. Check system clock and trusted network."
    if isinstance(cause, TimeoutError):
        return "TIMEOUT - Google did not respond in time. Retry later."
    if isinstance(exc, URLError):
        return (
            "NETWORK - Cannot reach Google. Check your internet connection and proxy."
        )
    import traceback

    return (
        "LOCAL - "
        + type(exc).__name__
        + " at line "
        + str(traceback.extract_tb(exc.__traceback__)[-1].lineno)
    )


cache = {}


def fetch_json(req, version):
    try:
        with urlopen(req, timeout=6) as resp:
            if resp.status != 200:
                raise ReplyError(version + " unexpected HTTP " + str(resp.status))
            if resp.headers.get_content_type() != "application/json":
                raise ReplyError(version + " HTTP 200, non-JSON content type")
            data = json.load(resp)
    except (UnicodeError, json.JSONDecodeError):
        raise ReplyError(version + " HTTP 200, unreadable JSON") from None
    if not isinstance(data, dict) or "error" in data:
        raise ReplyError(version + " HTTP 200, unexpected JSON structure")
    return data


def duration(item):
    try:
        return max(0, float(str(item.get("cacheDuration", "0s")).removesuffix("s")))
    except ValueError:
        return 0


def lookup(url, api_key):
    now = monotonic()
    key = sha256(url.encode()).digest()
    if key in cache and cache[key][0] > now:
        return cache[key][1], True
    base = "https://safebrowsing.googleapis.com/"
    headers = {"X-Goog-Api-Key": api_key, "Accept": "application/json"}
    try:
        data = fetch_json(
            Request(
                base + "v5/urls:search?" + urlencode({"urls": url}), headers=headers
            ),
            "V5",
        )
        if not data:
            raise ReplyError("V5 HTTP 200, empty JSON object")
        if not ("threats" in data or "cacheDuration" in data) or not isinstance(
            data.get("threats", []), list
        ):
            raise ReplyError("V5 HTTP 200, unexpected fields")
        hit = bool(data.get("threats"))
        ttl = duration(data)
        print("V5 lookup completed.", flush=True)
    except ReplyError as e:
        print(str(e) + ". Trying Google Safe Browsing V4.", flush=True)
        body = {
            "client": {"clientId": "sky-training", "clientVersion": "7.2"},
            "threatInfo": {
                "threatTypes": [
                    "MALWARE",
                    "SOCIAL_ENGINEERING",
                    "UNWANTED_SOFTWARE",
                    "POTENTIALLY_HARMFUL_APPLICATION",
                ],
                "platformTypes": [
                    "ANY_PLATFORM",
                    "WINDOWS",
                    "LINUX",
                    "OSX",
                    "ANDROID",
                    "IOS",
                    "ALL_PLATFORMS",
                ],
                "threatEntryTypes": ["URL"],
                "threatEntries": [{"url": url}],
            },
        }
        data = fetch_json(
            Request(
                base + "v4/threatMatches:find",
                data=json.dumps(body).encode(),
                headers={**headers, "Content-Type": "application/json"},
            ),
            "V4",
        )
        matches = data.get("matches", [])
        if (
            (data and "matches" not in data)
            or not isinstance(matches, list)
            or not all(isinstance(x, dict) for x in matches)
        ):
            raise ReplyError("V4 HTTP 200, unexpected fields")
        hit = bool(matches)
        ttl = min(map(duration, matches), default=0)
        print("V4 lookup completed.", flush=True)
    for k in list(cache):
        if cache[k][0] <= now:
            del cache[k]
    if ttl:
        cache[key] = (monotonic() + ttl, hit)
    return hit, False
