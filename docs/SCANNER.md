# Reading a scan

## Two sources of evidence

The browser asks whether the address has features that deserve scrutiny. The optional server asks whether Google lists it. A shortened link can trigger a local warning even if a lookup returns no match. A plain-looking URL can trigger a Google warning even if it passes every local rule.

```mermaid
flowchart TD
  A["Scan input"] --> B["Local rules"]
  B --> C{"Eligible public URL and lookup enabled?"}
  C -->|No| D["Local report"]
  C -->|Yes| E["Local Python server"]
  E --> F{"Unexpired result?"}
  F -->|Yes| G["Combined report"]
  F -->|No| H["Google Safe Browsing"]
  H -->|Response| G
  H -->|Error| I["Show local findings and lookup error"]
```

A list match takes priority. Otherwise a local warning remains visible even when Google returns no match. A failed or skipped check cannot produce the green verdict.

## What stays local

| Input | Browser behavior | Possible Google lookup |
| --- | --- | --- |
| URL | Parses HTTP or HTTPS. A domain without a scheme defaults to HTTPS. | Address and path on Scan, subject to the exclusions below |
| Email | Examines English wording, visible URLs and any supplied From and Reply-To domains | Never |
| SMS | Checks for pressure, payment requests, private information and visible links | Never |
| QR image | Decodes a PNG, JPEG or WebP image up to 10 MB in a canvas | Only the decoded web address, after an explicit scan |

The browser excludes credentials, query strings, fragments, IP addresses, single-label hosts and selected local or reserved suffixes. These checks cannot identify every private address. A public-looking path can still contain a secret. **Local only** applies to the current scanner tab. Check the setting again after switching tabs.

The message scanner reviews up to twelve unique links. It can miss unrecognized wording, languages other than English, disguised links and content inside attachments. The lookalike rule targets a few digit substitutions in the game's fictional dispatch name. It is not a brand directory.

## Storage and requests

- The offline page makes no reputation requests. In connected mode, the launcher tests a Google URL once at startup.
- The server listens on the loopback interface at port 8747. It accepts same-origin JSON at `POST /lookup`. It submits eligible addresses to Google and never fetches the scanned destination.
- A valid response contains boolean `hit` and `cached` fields. A failed lookup returns HTTP 503. The UI keeps local findings available.
- The server checks the [v5 URL search endpoint](https://developers.google.com/safe-browsing/reference/rest/v5/urls/search). If the reply has an unexpected format, the server retries the same URL with the [v4 lookup endpoint](https://developers.google.com/safe-browsing/v4/lookup-api). Authentication failures and timeouts do not trigger that fallback.
- When Google supplies a positive cache duration, the server keeps the result under a digest of the URL in memory. Closing the server discards the cache and key. The status badge describes the last check, not continuous monitoring.
- A local profile protects rescue progress with a game passphrase. Challenge answers and nickname-based storage keys are readable in browser storage. Clearing site data removes saved progress. Profiles are specific to the browser and origin. No reset or account recovery service exists.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Offline mode after starting Python | Use the tab at `127.0.0.1:8747`. Opening the HTML directly always runs offline. |
| Port 8747 unavailable | Stop an earlier copy with Ctrl+C. |
| Missing dist/index.html | Run the build from the source root, or extract the entire built archive. |
| Key rejected or access denied | Verify that the key belongs to the project with Safe Browsing enabled and permits that API. Avoid sharing the key in screenshots. |
| No readable QR code | Crop to a single code with a clear border and try again. |
