# Crime in the Sky

[Play in your browser](https://malakalamir.github.io/Escape-room-cyber-security-game/) · [Read the scanner guide](https://github.com/malakalamir/Escape-room-cyber-security-game/blob/stable/docs/SCANNER.md)

Choose **Play story** or sign in, follow the four witnesses and complete the rescue. Select **Unlock Investigation Center** to claim your reward. Saved profiles keep the reward on the hero roster. Guest progress ends on exit or refresh.

## Choose a version

- **Crime-in-the-Sky.html** opens directly in your browser and runs the game, nine training cases and local checks without an account or API key.
- **Crime-in-the-Sky.zip** includes the prebuilt game. Extract the whole archive and open `dist/index.html` for offline play. For optional Google Safe Browsing checks on Windows, install Python 3.10+ and open `Start game.cmd`. Paste your own key only at the hidden prompt.
- **Source code** is for developers. Run `npm ci` and `npm run build` with Node.js 24.

Eligible addresses and paths go to Google only in connected mode. Keep private links local. The scanner can miss unsafe pages and flag legitimate ones. Use it for training.

This build checks the TypeScript source and runs nine JavaScript and nine Python tests. Tests use simulated Google responses.
