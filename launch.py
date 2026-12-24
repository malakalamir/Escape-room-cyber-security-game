"""Run from the repository root after npm run build."""

import warnings, getpass, webbrowser
from backend.server import ThreadingHTTPServer, Local, PAGE, ORIGIN
from backend.reputation import diagnosis, lookup

if __name__ == "__main__":
    if not PAGE.exists():
        raise SystemExit(
            "Missing dist/index.html. Run npm ci and npm run build first."
        )
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 8747), Local)
    except OSError:
        raise SystemExit(
            "Port 8747 unavailable. Stop the previous server with Ctrl+C in its CMD window."
        )
    warnings.simplefilter("error", getpass.GetPassWarning)
    print(
        "This checks https://www.google.com/ with Google Safe Browsing before opening Crime in the Sky."
    )
    try:
        HOST_KEY = getpass.getpass("Paste API key (hidden), then press Enter: ").strip()
    except getpass.GetPassWarning:
        raise SystemExit("Open this file from Windows CMD to hide the key.")
    if not HOST_KEY or not HOST_KEY.isascii() or any(c.isspace() for c in HOST_KEY):
        raise SystemExit("Invalid input. Copy only the API key, then retry.")
    print("Checking connection...", flush=True)
    server.api_key = HOST_KEY
    try:
        lookup("https://www.google.com/", HOST_KEY)
    except Exception as exc:
        print("TEST FAILED:", diagnosis(exc))
        server.server_close()
        raise SystemExit(1)
    print("TEST PASSED - Google Safe Browsing responded. Keep this window open.")
    print(ORIGIN + "   Press Ctrl+C to stop.")
    webbrowser.open(ORIGIN)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()
