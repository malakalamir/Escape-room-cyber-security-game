# Crime in the Sky

**[Play the browser demo](https://malakalamir.github.io/Escape-room-cyber-security-game/)** · [Download V8.1.1](https://github.com/malakalamir/Escape-room-cyber-security-game/releases/tag/v8.1.1) · [Source and tests](docs/DEVELOPMENT.md)

A balcony gives way. Four witnesses saw what happened. Which superhero will recognize the person in danger?

Crime in the Sky pairs that short browser game with a phishing investigation lab. Both ask the same question: **which detail changes your decision?** In the rescue, it might be a name a witness remembers. In a link, it might be a single `@`.

[Run locally](#run-locally) · [How the scanner works](docs/SCANNER.md) · [Developer guide](docs/DEVELOPMENT.md) · [Test plan](docs/TESTING.md)

![Game home screen with Play story, Sign up and Log in](docs/story.png)

## Try a case

Finish the rescue and choose **Unlock Investigation Center**. Select **Disguised link**, then press **Scan URL**. The sample looks like a dispatch address.

```text
https://dispatch.city.example@divert.example/rescue
```

The browser reads `dispatch.city.example` as user information. The destination is **divert.example**. The scanner shows the mismatch without visiting the address. Both names are fictional, so the example works offline.

![Scanner report showing divert.example as the actual destination](docs/scanner.png)

To inspect your own address, paste it and press **Scan URL** directly. The sample buttons replace the text in the box.

## Run locally

The [live demo](https://malakalamir.github.io/Escape-room-cyber-security-game/) and [downloadable HTML](https://github.com/malakalamir/Escape-room-cyber-security-game/releases/download/v8.1.1/Crime-in-the-Sky.html) run local checks only. For the optional Google lookup, download the **Crime-in-the-Sky-V8.1.1.zip** release asset.

**Already have the built game?** Extract the download and open `dist/index.html`. You can play, inspect links, decode QR images, review messages and complete the challenges without an account or API key. A source checkout needs the build step below.

### Build from source

Use Node.js 24 and npm. In a terminal at the repository root, run these commands.

```sh
npm ci
npm run build
```

Open **dist/index.html** in a browser. The build embeds the interface, illustrations and QR decoder in one file. You can copy that file to a second computer.

### Add Google Safe Browsing

This optional mode is for noncommercial training. It needs Python 3.10 or later and a key restricted to [Safe Browsing API](https://console.cloud.google.com/apis/library/safebrowsing.googleapis.com). The server uses the Python standard library.

1. On Windows, double-click **Start game.cmd**. On macOS or Linux run `python3 launch.py`.
2. Paste the key at the hidden terminal prompt. The launcher checks a public Google address before opening [the game](http://127.0.0.1:8747/).
3. Keep the terminal open. Once you unlock the Investigation Center, scan a public address. The report separates local clues from the list result.
4. Press **Ctrl+C** in the terminal to stop the server.

**Privacy.** In connected mode, scanning an eligible URL sends its address and path to Google. Choose **Local only** before scanning sensitive links. Email text, SMS text and uploaded QR images stay in the browser. A decoded web address can be submitted when you press Scan. Never paste passwords, reset links or personal messages into a demonstration.

## Play the story

Choose **Play story** to play as a guest. Explore the ten superhero profiles and press **Start rescue**. The witness notebook keeps earlier clues available when you make the call. An incorrect choice gives feedback and another attempt. Complete the rescue to unlock the Investigation Center. Returning players with a saved rescue can reopen it from the hero roster.

![The ten superheroes in the original game roster](docs/crew.png)

The **Challenges** tab has three levels of three cases each. Your latest answer counts, so replaying the same case cannot inflate your score. Nine correct answers earn 90 XP, three badges and a printable completion certificate. The certificate records a game achievement.

## What the results mean

| Result | How to read it |
| --- | --- |
| Potential threat detected | Google returned a list match. Avoid the address and verify the request independently. |
| Suspicious website or message | A local rule found a clue worth checking. The report explains which one. |
| No known threats detected | The lookup returned no match and local rules found no warning signs. |
| Verification unavailable | The lookup was skipped or failed. The report gives the reason. |

Google Safe Browsing can flag a legitimate site or miss a dangerous one. Local rules can make both errors too. The scanner does not open pages, follow redirects, inspect attachments or verify who sent a message. Read the [Safe Browsing advisory](https://developers.google.com/safe-browsing/v4/advisory) and [usage terms](https://developers.google.com/safe-browsing/reference/Appropriate.Usage).

## Project history

The original [Python desktop prototype](https://github.com/malakalamir/Escape-room-cyber-security-game/tree/9cdfff1178182bae219d365e9d0cde9134bba490) used Tkinter and images from a local Downloads folder. Version 8.1 restores the original superhero portraits and story in a self-contained build. Python now handles only the optional reputation check.

See [third-party notices](THIRD_PARTY.txt) for the bundled libraries.

This fan project is independent of Marvel and DC. The characters and artwork belong to their respective rights holders.
