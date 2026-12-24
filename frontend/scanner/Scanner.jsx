import { useState, useEffect, useRef } from "react";
import jsQR from "jsqr";
import { names, samples, testURL } from "./examples";
import { analyze, parseLink, blocked, verdict } from "./analysis";
import { connected, lookup } from "./reputation";
export function Scanner({ mode, notify }) {
  const web = mode === 0 || mode === 3;
  const [text, edit] = useState(web ? "" : samples[mode]),
    [result, report] = useState(
      web ? null : () => analyze(samples[mode], mode),
    ),
    [busy, wait] = useState(false),
    [preview, show] = useState(""),
    [local, only] = useState(false),
    serial = useRef(0),
    pending = useRef(null);
  useEffect(
    () => () => {
      pending.current?.abort();
      serial.current++;
    },
    [],
  );
  function change(v) {
    edit(v);
    report(null);
    show("");
    wait(false);
    pending.current?.abort();
    serial.current++;
  }
  async function run(v, manual = true) {
    const id = ++serial.current;
    pending.current?.abort();
    const ctrl = new AbortController();
    pending.current = ctrl;
    const r = analyze(v, mode);
    if (r.error) {
      report(r);
      return;
    }
    const u = r.urls[0];
    report(null);
    wait(true);
    r.skip = web
      ? blocked(u) ||
        (!connected
          ? "Open Start game.cmd to enable Google checks."
          : local
            ? "Local only selected."
            : !manual
              ? "Press Scan to check this address with Google."
              : "")
      : "Message text stays local. Sender identity and attachments are unverified.";
    if (web && !r.skip) {
      const timer = setTimeout(() => ctrl.abort(), 18000);
      try {
        const data = await lookup(u.href, ctrl.signal);
        r.hit = data.hit;
        r.cached = data.cached;
      } catch (error) {
        r.failed =
          error.userMessage ||
          "Check that the launcher is running and try again.";
      } finally {
        clearTimeout(timer);
      }
      if (id === serial.current)
        notify(
          r.failed
            ? "Last lookup failed"
            : r.cached
              ? "Cached Google result"
              : "Google responded",
        );
    }
    await new Promise((done) => setTimeout(done, 260));
    if (id === serial.current) {
      report(r);
      wait(false);
    }
  }
  async function decode(file) {
    if (!file) return;
    change("");
    const id = serial.current;
    wait(true);
    try {
      if (file.size > 10000000 || !/^image\/(png|jpeg|webp)$/.test(file.type))
        throw Error("Choose a PNG, JPEG or WebP image up to 10 MB.");
      const img = await createImageBitmap(file);
      if (id !== serial.current) {
        img.close();
        return;
      }
      const c = document.createElement("canvas"),
        scale = Math.min(1, 1500 / Math.max(img.width, img.height));
      c.width = img.width * scale;
      c.height = img.height * scale;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      img.close();
      const qr = jsQR(
        ctx.getImageData(0, 0, c.width, c.height).data,
        c.width,
        c.height,
      );
      if (!qr?.data)
        throw Error(
          "No readable QR code. Try a clearer, tightly cropped image.",
        );
      edit(qr.data);
      show(c.toDataURL());
      run(qr.data, false);
    } catch (e) {
      if (id === serial.current) {
        wait(false);
        report({ error: e.message || "Unable to read image." });
      }
    }
  }
  const { hit, clear, warnings, level, title } = verdict(result, web);
  const reason = web && text ? blocked(parseLink(text)) : "";
  return (
    <div className="columns7">
      <div className="card7">
        <div className="line7">
          <b>
            {
              ["Website address", "Email content", "Text message", "QR image"][
                mode
              ]
            }
          </b>
          <small>01 / INPUT</small>
        </div>
        <p>
          {
            [
              "Paste your own link below. Choosing a sample replaces it. The scanner never opens the destination.",
              "Paste the message. Include From and Reply-To if available.",
              "Paste a text message to check its wording and links.",
              "Upload a QR code to reveal the text inside. Nothing opens automatically.",
            ][mode]
          }
        </p>
        {mode === 3 && (
          <div className="upload7">
            {(preview || text === samples[3]) && (
              <img alt="QR code" src={preview || "QR_DATA_HERE"} />
            )}
            <input
              aria-label="Upload QR image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                decode(e.target.files[0]);
                e.target.value = "";
              }}
            />
          </div>
        )}
        <textarea
          aria-label={names[mode] + " content"}
          dir="auto"
          readOnly={mode === 3}
          rows={web ? 3 : 5}
          value={text}
          maxLength={12000}
          placeholder={
            mode === 3
              ? "Decoded text appears here"
              : web
                ? "https://www.example.com"
                : "Paste here…"
          }
          spellCheck={false}
          onChange={(e) => change(e.target.value)}
        />
        <div className="line7">
          {mode === 0 ? (
            <div className="samples72">
              <button onClick={() => change("https://www.google.com/")}>
                Google sample
              </button>
              <button onClick={() => change(testURL)}>Phishing sample</button>
              <button onClick={() => change(samples[0])}>Disguised link</button>
            </div>
          ) : (
            <button
              onClick={() => {
                change(samples[mode]);
                run(samples[mode], false);
              }}
            >
              Load example
            </button>
          )}
          <button onClick={() => change("")}>Clear</button>
        </div>
        {web && connected && (
          <label className="local72">
            <input
              type="checkbox"
              checked={local}
              onChange={(e) => {
                only(e.target.checked);
                serial.current++;
                pending.current?.abort();
                wait(false);
                report(null);
              }}
            />
            Local only
          </label>
        )}
        {web && (
          <div className="privacy72">
            {reason ||
              (connected && !local
                ? "Scan sends the address and path to Google Safe Browsing. Keep private links local."
                : "Only local checks will run.")}
          </div>
        )}
        <button
          className="primary7"
          disabled={busy || !text.trim()}
          onClick={() => run(text)}
        >
          {busy ? "Analyzing…" : "Scan " + names[mode] + "  →"}
        </button>
        {!web && (
          <div className="note7">
            Local analysis only. Remove private details before pasting.
          </div>
        )}
      </div>
      <div className={"card7 report7 l" + level} aria-live="polite">
        <div className="line7">
          <b>Analysis report</b>
          <small>02 / RESULTS</small>
        </div>
        {busy ? (
          <div className="loading7">Checking for warning signs…</div>
        ) : !result ? (
          <div className="empty72">
            <b>Ready to scan</b>
            <p>
              {web
                ? "The report combines local warning signs and any available Google result."
                : "Scan to see the warning signs."}
            </p>
            {text === testURL && (
              <p>
                This is a phishing test address. Scan it here without visiting
                it.
              </p>
            )}
          </div>
        ) : result.error ? (
          <p role="alert">{result.error}</p>
        ) : (
          <>
            <div className="verdict7">
              <strong>{title}</strong>
            </div>
            {result.urls.length > 0 && (
              <>
                <small>
                  DESTINATION HOST{result.urls.length > 1 ? "S" : ""}
                </small>
                <div className="host7">
                  {result.urls.map((u) => u.host).join(" • ")}
                </div>
              </>
            )}
            <div className="find72">
              <div>
                <b>Local analysis</b>
                <span>
                  {warnings} warning sign{warnings === 1 ? "" : "s"}
                </span>
              </div>
              {web && (
                <div>
                  <b>Google Safe Browsing</b>
                  <span>
                    {hit
                      ? "Threat listed"
                      : clear
                        ? "No match"
                        : result.failed
                          ? "Unavailable"
                          : "Skipped"}
                    {result.cached ? " · cached" : ""}
                  </span>
                </div>
              )}
            </div>
            {hit && (
              <p>
                Google flagged this address as potentially dangerous.{" "}
                <a
                  href="https://developers.google.com/safe-browsing/v4/advisory"
                  target="_blank"
                  rel="noreferrer"
                >
                  Advisory provided by Google
                </a>
                .{" "}
                <a
                  href="https://support.google.com/chrome/answer/99020"
                  target="_blank"
                  rel="noreferrer"
                >
                  About unsafe sites
                </a>
                .
              </p>
            )}
            {(result.failed || result.skip) && (
              <p>{result.failed || result.skip}</p>
            )}
            {result.match && (
              <p>The hostname matches the fictional rescue team.</p>
            )}
            {result.list.map((x) => (
              <p key={x.title}>
                <b>{x.title}</b>
                <br />
                {x.why}
              </p>
            ))}
            <div className="action7">
              {hit
                ? "Avoid this address. Use a trusted bookmark or contact the organization directly."
                : level === 2
                  ? "Do not follow this link or reply. Verify the request separately."
                  : warnings
                    ? "Pause and verify through an official app or a trusted contact."
                    : clear
                      ? "No match on the lists checked. This does not guarantee safety."
                      : "Verify the source independently before proceeding."}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
