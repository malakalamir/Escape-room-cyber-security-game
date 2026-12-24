# Testing the game and scanner

## Repeatable checks

Run `npm test` for the browser-independent rules and `python -m unittest discover -s tests` for the server. Both run without credentials. The Python suite substitutes synthetic HTTP responses for traffic to Google.

The tests check the hostname after user information, malformed input, excluded addresses, priority of Google warnings, local warnings after a negative lookup, message clues, QR payloads, quiz data, cache reuse, response fallback, timeouts and malformed responses. Passing them does not measure real-world detection accuracy.

## Browser checklist

| Action | Expected result |
| --- | --- |
| Open the built file and choose Try scanner | The lab opens immediately and displays Offline mode. |
| Select Disguised link and scan | The destination is divert.example. The report explains the text before the @ sign. |
| Paste a domain, then click a sample | The sample replaces the text. Nothing leaves the browser until Scan. |
| Choose Play story and follow the witnesses | The notebook contains four entries by the final call. |
| Choose a responder without a winch, then try Kestrel | The game offers a retry, plays the rescue and opens the lab. |
| Answer all nine cases correctly | The score reaches 90 XP. Print preview shows the certificate. |
| Load email and SMS examples | Each report names at least one clue. Neither requests a reputation lookup. |
| Upload a QR image containing a fictional address | The text is visible before any lookup. No destination opens. |
| Repeat at a 360 px viewport | The report stacks below the input and the tabs remain reachable. |

## Optional live check

Start the companion as described in the [README](../README.md). Keep the terminal open and use the tab that opens automatically.

1. Select Google sample and scan. Check the Google row for the actual service response.
2. Select Phishing sample and scan. The button fills a public test address. Do not visit it. If the service returns a match, the report must show a potential threat even when the local count is zero.
3. Enable Local only and scan again. The Google row should read Skipped.
4. Stop the server, clear Local only and scan a normal public URL. The report should display an unavailable lookup. No green result should appear.

Listings change. Record the address, time, software version and returned verdict for demonstrations. Omit the API key and any personal data.
