# Working on Crime in the Sky

## Edit the source

| Change | Start here |
| --- | --- |
| Home screen, navigation and story | [App.tsx](../frontend/game/App.tsx) |
| Rescue equipment, dialogue and emblems | [cast.ts](../frontend/game/cast.ts) |
| Animated scene | [Rescue.tsx](../frontend/game/Rescue.tsx) |
| Local profile storage | [local.ts](../frontend/game/local.ts) |
| URL and message rules, privacy exclusions, verdict priority | [analysis.js](../frontend/scanner/analysis.js) |
| Inputs, QR decoding and reports | [Scanner.jsx](../frontend/scanner/Scanner.jsx) |
| Exercises and explanations | [lessons.js](../frontend/training/lessons.js) |
| Local routes and request validation | [server.py](../backend/server.py) |
| Google responses, cache and diagnostics | [reputation.py](../backend/reputation.py) |

React renders two entry points from the same application. Story mode opens the investigation center after the rescue. The direct route skips the story without awarding rescue credit. The scanner and quiz are independent of the profile code.

## Typical change

Suppose the scanner should recognize another shortening service. Add a synthetic case in [scanner.test.mjs](../tests/scanner.test.mjs) and run `npm test`. Change the hostname check in `analysis.js`. Include a second case for a similar but unrelated hostname. A shortening service hides the destination, so the explanation should describe uncertainty rather than claim a confirmed threat.

Run from the project root with Node 24 and Python 3.12.

```sh
npm ci
npm run check
npm test
python -m unittest discover -s tests
npm run build
```

Use `python3` if required by your platform. The compiler checks TypeScript files. The JavaScript scanner has separate behavior tests. Run `npm run format` to format the frontend, build script and JavaScript tests.

## Distribution

[The build script](../scripts/build.mjs) bundles React and jsQR, inlines CSS and generates a QR sample from the same address used in the app. It appends the bundled dependency notices. Edit source files and rebuild after each change. Generated output is excluded from Git.

[The checks workflow](../.github/workflows/checks.yml) runs the tests and builds a downloadable artifact on pushes and pull requests. It needs no API key. Static hosting can serve the offline build. Keep the Python server on the local machine. It has no public authentication or shared quota controls.

## Keeping changes reviewable

Use fictional addresses for new fixtures. Never commit real messages, keys, local database files or logs. Keep a failing example with each rule change. When the interface changes, refresh the screenshots using sample data. Review the [browser checklist](TESTING.md) before packaging a release.
