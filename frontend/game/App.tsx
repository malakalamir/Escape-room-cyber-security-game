import { Rescue } from "./Rescue";
const scenes = [
  "Help! The balcony is breaking away!",
  "Nia is hanging from the railing. We can’t reach her from the street.",
  "There’s a steel anchor on the roof directly above her.",
  "The rescue team needs a harness and a cable winch. Who carries both?",
];
import { useState, useRef } from "react";
import { Skyline } from "./Art";
import { cast, portraits, canRescue } from "./cast";
type Player = { name: string; stars: number };
import { unlock, persistent } from "./local";
import { Center } from "../Center";
type Profile = Player & { save?: (stars: number) => Promise<void> };
type Page =
  | "home"
  | "signup"
  | "login"
  | "roster"
  | "story"
  | "pick"
  | "reply"
  | "win"
  | "prize"
  | "help";
const guest = { name: "Guest", stars: 0 };
const clues = [
  "Balcony failure",
  "Nia is out of reach",
  "A roof anchor",
  "Harness and winch required",
];
function Notes({ through }: { through: number }) {
  return (
    <details>
      <summary>Witness notebook · {through + 1}/4</summary>
      {clues.slice(0, through + 1).map((c, i) => (
        <p key={c}>
          <b>
            0{i + 1} / {c}
          </b>
          <br />
          {scenes[i]}
        </p>
      ))}
    </details>
  );
}
export default function App() {
  const session = useRef<(boolean | null)[] | null>(null);
  const [page, setPage] = useState<Page>("home");
  const [player, setPlayer] = useState<Profile | null>(null);
  const [done, complete] = useState(false);
  const [scene, show] = useState(0);
  const [hero, pick] = useState(0);
  const [tried, remember] = useState<number[]>([]);
  const [note, say] = useState("");
  const [busy, wait] = useState(false);
  const [name, setName] = useState("");
  const [visible, reveal] = useState(false);
  const [returnTo, back] = useState<Page>("home");
  const [length, count] = useState(0);
  const [motion, animate] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const signup = page === "signup";
  function go(p: Page) {
    count(0);
    setPage(p);
    say("");
    reveal(false);
    window.scrollTo(0, 0);
  }
  function enter(p: Profile) {
    session.current = null;
    setPlayer(p);
    complete(Boolean(p.stars & 1));
    setName("");
    remember([]);
    pick(0);
    go("roster");
  }
  async function account(form: HTMLFormElement) {
    const data = new FormData(form);
    const nick = String(data.get("name") || "").trim();
    if (!/^[\p{L}\p{M}\p{N} _-]{3,20}$/u.test(nick))
      return say("Choose 3–20 letters, numbers, underscores or hyphens.");
    wait(true);
    say("");
    try {
      const pass = String(data.get("password") || "");
      if (!pass.trim()) return say("Enter your game passphrase.");
      if (signup && pass !== data.get("confirm"))
        return say("The passphrases do not match.");
      const profile = await unlock(nick, pass, signup);
      if (signup) {
        setName(nick);
        go("login");
        say(
          persistent
            ? "Your local profile is ready. Log in with your new passphrase."
            : "Temporary profile created. Log in now before refreshing.",
        );
      } else enter(profile);
    } catch (e) {
      say(
        e instanceof Error && e.name === "Error"
          ? e.message
          : "Unable to complete sign-in. Try the downloaded file in Chrome or Edge, or play as guest.",
      );
    } finally {
      wait(false);
    }
  }
  function exit() {
    session.current = null;
    setPlayer(null);
    complete(false);
    setName("");
    go("home");
  }
  function start() {
    show(0);
    remember([]);
    pick(0);
    go("story");
  }
  async function win() {
    wait(true);
    try {
      if (player !== guest) {
        await player?.save?.(1);
      }
      complete(true);
      go("win");
    } catch {
      complete(true);
      go("win");
      say(
        "Rescue complete, but progress could not be saved. Log in again before replaying.",
      );
    } finally {
      wait(false);
    }
  }
  const selected = cast[hero];
  return (
    <main className={motion ? "motion" : "still"}>
      <header>
        <button
          className="plain logo"
          disabled={busy}
          onClick={() => go(player ? "roster" : "home")}
        >
          <b>ϟ</b> ESCAPE GAME
        </button>
        <nav>
          <button
            className="plain"
            aria-pressed={motion}
            onClick={() => animate(!motion)}
          >
            Motion {motion ? "on" : "off"}
          </button>
          {player && <span>{player.name}</span>}
          {page !== "help" && (
            <button
              disabled={busy}
              className="plain"
              onClick={() => {
                back(page);
                go("help");
              }}
            >
              Help
            </button>
          )}
          {player && (
            <button className="plain" disabled={busy} onClick={exit}>
              {player === guest ? "Exit" : "Log out"}
            </button>
          )}
        </nav>
      </header>
      {page === "prize" ? (
        <Center
          player={player?.name || "Guest"}
          guest={!player || player === guest}
          session={session}
          back={() => go(player ? "roster" : "home")}
          rescued={done}
        />
      ) : page === "home" ? (
        <>
          <section className="cover">
            <Skyline />
            <div className="covertext">
              <small className="tag">CYBERSECURITY EDITION / 08</small>
              <h1>
                Crime in
                <br />
                the <em>Sky</em>
              </h1>
              <p>
                A balcony breaks. Someone calls for help.
                <br />
                Hear the witnesses. Find the right hero.
              </p>
              <div className="actions">
                <button onClick={() => enter(guest)}>Play story →</button>
                <button className="secondary" onClick={() => go("prize")}>
                  Try scanner
                </button>
              </div>
            </div>
          </section>
          <div className="bar">
            <span>
              {persistent
                ? "Local profiles · Profiles stay in this browser"
                : "Temporary profiles · Refreshing clears this preview"}
            </span>
            <div>
              <button className="plain" onClick={() => go("signup")}>
                Sign up
              </button>
              <button className="plain" onClick={() => go("login")}>
                Log in
              </button>
            </div>
          </div>
        </>
      ) : (
        <section className="sheet" key={page}>
          {(signup || page === "login") && (
            <form
              noValidate
              onSubmit={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  e.target instanceof HTMLInputElement &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  if (!busy) account(e.currentTarget);
                }
              }}
            >
              <small>LOCAL GAME PROFILE</small>
              <h2>{signup ? "Sign up" : "Log in"}</h2>
              <p>
                {persistent
                  ? "Use a game-only passphrase. Open this same file in the same browser to return. No password reset."
                  : "Temporary profile only. This preview blocks storage. Log in here before refreshing, or download the file for a lasting profile."}
              </p>
              {
                <label>
                  Nickname
                  <input
                    name="name"
                    defaultValue={name}
                    placeholder="3–20 letters, digits, _ or -"
                    autoComplete="username"
                    maxLength={20}
                  />
                </label>
              }
              {
                <>
                  <label>
                    Game passphrase
                    <input
                      name="password"
                      onInput={(e) =>
                        count(
                          [...e.currentTarget.value.trim().normalize("NFC")]
                            .length,
                        )
                      }
                      autoComplete={
                        signup ? "new-password" : "current-password"
                      }
                      type={visible ? "text" : "password"}
                      placeholder={
                        signup
                          ? "At least 15 characters"
                          : "Your game passphrase"
                      }
                    />
                  </label>
                  {signup && (
                    <label>
                      <span className="meter">
                        {length < 15
                          ? 15 - length + " more characters needed"
                          : "Length met"}{" "}
                        · Use at least 5 different characters
                      </span>
                      Confirm passphrase
                      <input
                        name="confirm"
                        type={visible ? "text" : "password"}
                        autoComplete="new-password"
                      />
                    </label>
                  )}
                  <button
                    type="button"
                    className="plain"
                    onClick={() => reveal(!visible)}
                  >
                    {visible ? "Hide" : "Show"} passphrase
                  </button>
                </>
              }
              <div role="status">{busy ? "Please wait…" : note}</div>
              <button
                disabled={busy}
                type="button"
                onClick={(e) => {
                  if (!busy) account(e.currentTarget.form!);
                }}
              >
                {signup ? "Create account" : "Log in"}
              </button>
              <button
                disabled={busy}
                type="button"
                className="plain"
                onClick={() => go(signup ? "login" : "signup")}
              >
                {signup ? "Already registered? Log in" : "New player? Sign up"}
              </button>
            </form>
          )}
          {page === "help" && (
            <>
              <h2>How to play</h2>
              <p>
                Choose Play story to hear four witnesses. Match their clues to a
                crew member’s equipment. Open the notebook to read the clues
                again.
              </p>
              <p>
                Choose Try scanner to inspect a link without playing first. The
                three sample buttons replace the text in the box. Press Scan to
                check what’s there.
              </p>
              <p>
                Local profiles save rescue progress in this browser. Guest
                progress ends on exit or refresh.
              </p>
              <button onClick={() => go(returnTo)}>Back</button>
            </>
          )}
          {(page === "roster" || page === "pick") && (
            <>
              <small>
                {page === "pick"
                  ? "THE BALCONY / FINAL CALL"
                  : done
                    ? "★ RESCUE COMPLETE"
                    : "HERO FILES / 10 ON CALL"}
              </small>
              <h2>
                {page === "pick" ? "Who can save her?" : "Meet the heroes"}
              </h2>
              {page === "pick" && <Notes through={3} />}
              <div className="grid">
                {cast.map((h, i) => (
                  <button
                    key={h.name}
                    aria-pressed={page === "roster" && hero === i}
                    onClick={() => {
                      pick(i);
                      if (page === "pick") {
                        if (!canRescue(i) && !tried.includes(i))
                          remember([...tried, i]);
                        go("reply");
                      }
                    }}
                  >
                    <img src={portraits[i]} alt="" />
                    {h.name}
                    {page === "pick" && tried.includes(i) && (
                      <strong>Called</strong>
                    )}
                  </button>
                ))}
              </div>
              {page === "roster" ? (
                <>
                  <p aria-live="polite">
                    <b>{selected.name}</b> · {selected.power}
                    <br />
                    {selected.abilities.join(" / ")}
                  </p>
                  <button onClick={start}>
                    {done ? "Replay rescue" : "Start rescue"} →
                  </button>{" "}
                  {done && (
                    <button className="plain" onClick={() => go("prize")}>
                      Investigation Center
                    </button>
                  )}
                </>
              ) : (
                <button
                  className="plain"
                  onClick={() => {
                    show(3);
                    go("story");
                  }}
                >
                  Review witnesses
                </button>
              )}
            </>
          )}
          {page === "story" && (
            <>
              <small>CRIME IN THE SKY / 0{scene + 1} OF 04</small>
              <h2>{scene ? "Witness " + scene : "A cry for help"}</h2>
              <button
                className="panel"
                key={scene}
                onClick={() => (scene === 3 ? go("pick") : show(scene + 1))}
              >
                <img src={portraits[10 + scene]} alt="" />
                <b>{scenes[scene]}</b>
              </button>
              {scene > 0 && (
                <button className="plain" onClick={() => show(scene - 1)}>
                  ← Previous
                </button>
              )}
              <button
                onClick={() => (scene === 3 ? go("pick") : show(scene + 1))}
              >
                {scene === 3 ? "Call a hero" : "Continue"} →
              </button>
              <Notes through={scene} />
            </>
          )}
          {page === "reply" && (
            <>
              <h2>{selected.name}</h2>
              <div className="panel">
                <img src={portraits[hero]} alt="" />
                <b>{selected.line}</b>
              </div>
              {canRescue(hero) ? (
                <button disabled={busy} onClick={win}>
                  Finish rescue →
                </button>
              ) : (
                <>
                  <button onClick={() => go("pick")}>Try another hero</button>
                  {tried.length >= 2 && (
                    <p>Hint · Look for a hero who can rig a cable winch.</p>
                  )}
                  <Notes through={3} />
                </>
              )}
            </>
          )}
          {page === "win" && (
            <>
              <small>★ RESCUE COMPLETE</small>
              <h2>You saved Nia!</h2>
              <Rescue motion={motion} />
              <p>
                {tried.length === 0
                  ? "You reached the right hero on your first call."
                  : "Heroes contacted • " + (tried.length + 1)}
              </p>
              <button onClick={() => go("prize")}>
                Unlock Investigation Center
              </button>{" "}
              <button className="plain" onClick={start}>
                Replay rescue
              </button>
            </>
          )}

          {page !== "roster" && page !== "help" && (
            <footer>
              <button
                className="plain"
                disabled={busy}
                onClick={() => go(player ? "roster" : "home")}
              >
                ← {player ? "Hero files" : "Main menu"}
              </button>
            </footer>
          )}
        </section>
      )}
      {!signup && page !== "login" && (
        <div role="status">{busy ? "Please wait…" : note}</div>
      )}
    </main>
  );
}
