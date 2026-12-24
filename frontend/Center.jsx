import { useState } from "react";
import { Academy } from "./training/Academy";
import { tiers } from "./training/lessons";
import { names } from "./scanner/examples";
import { Scanner } from "./scanner/Scanner";
import { connected } from "./scanner/reputation";
function Radar() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="radar">
      <defs>
        <linearGradient id="beam">
          <stop stopColor="#53ffcd" stopOpacity="0" />
          <stop offset="1" stopColor="#53ffcd" stopOpacity=".5" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#56dbca" opacity=".4">
        {[23, 44, 66, 88].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} />
        ))}
        <path d="M12 100H188M100 12V188M38 38L162 162M38 162L162 38" />
      </g>
      <path
        className="sweep"
        d="M100 100L100 12A88 88 0 0 1 176 56Z"
        fill="url(#beam)"
      />
      {[
        [132, 70],
        [68, 119],
        [121, 157],
        [48, 58],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4" fill="#80ffdc" />
      ))}
    </svg>
  );
}
export function Center({ player, back, guest, session, rescued }) {
  const [status, notify] = useState(
      connected ? "Live checks enabled" : "Offline mode",
    ),
    [mode, tab] = useState(0),
    key = "sky7-progress-" + player,
    [record, update] = useState(() => {
      try {
        if (session.current) return session.current;
        const a = !guest && JSON.parse(localStorage.getItem(key));
        if (
          Array.isArray(a) &&
          a.length === 9 &&
          a.every((x) => x === null || typeof x === "boolean")
        )
          return a;
      } catch {}
      return Array(9).fill(null);
    }),
    [temp, temporary] = useState(guest);
  function save(a) {
    session.current = a;
    update(a);
    if (!guest)
      try {
        localStorage.setItem(key, JSON.stringify(a));
      } catch {
        temporary(true);
      }
  }
  return (
    <div className="hub7">
      <div className="banner7">
        <Radar />
        <small>{rescued ? "★ RESCUE COMPLETE" : "FIELD TRAINING"} / 8.1</small>
        <h2>Investigation Center</h2>
        <p>
          Inspect a suspicious link or message, or test your instincts in nine
          cases.
        </p>
        <div className="line7">
          <b>
            {record.filter(Boolean).length * 10} XP　·　
            {
              tiers.filter((_, i) =>
                record.slice(3 * i, 3 * i + 3).every(Boolean),
              ).length
            }{" "}
            / 3 badges
          </b>
          <span
            role="status"
            className={
              "badge72 " +
              (!connected || status.includes("failed") ? "off72" : "")
            }
          >
            ● {status}
          </span>
        </div>
      </div>
      <div className="tabs7">
        {[...names, "Challenges"].map((x, i) => (
          <button key={x} aria-pressed={mode === i} onClick={() => tab(i)}>
            {x}
          </button>
        ))}
      </div>
      {mode === 4 ? (
        <Academy player={guest ? "" : player} save={save} record={record} />
      ) : (
        <Scanner notify={notify} key={mode} mode={mode} />
      )}
      <div className="line7 foot7">
        <button onClick={back}>← {rescued ? "Hero files" : "Main menu"}</button>
        <span>
          {temp
            ? "Progress lasts until exit or refresh."
            : "Challenge progress saved in this browser."}{" "}
          Training estimates only. No safety guarantees.
        </span>
      </div>
    </div>
  );
}
