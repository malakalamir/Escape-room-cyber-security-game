import { useState } from "react";
import { lessons, tiers, badges } from "./lessons";
export function Academy({ record, save, player }) {
  const [q, ask] = useState(null),
    [answer, choose] = useState(null),
    [name, rename] = useState(player || "");
  const done = record.filter((x) => x != null).length,
    right = record.filter(Boolean).length;
  function next(i) {
    ask(i);
    choose(null);
  }
  if (q !== null) {
    let [prompt, options, correct, why] = lessons[q];
    return (
      <div className="card7">
        <small>
          {tiers[Math.floor(q / 3)]} / CASE {q + 1} OF 9
        </small>
        <h3>{prompt}</h3>
        {options.map((opt, i) => (
          <button
            key={opt}
            className="choice7"
            disabled={answer !== null}
            onClick={() => {
              choose(i);
              let r = record.slice();
              r[q] = i === correct;
              save(r);
            }}
          >
            {opt}
          </button>
        ))}
        {answer !== null && (
          <div role="status">
            <p>
              <b>{answer === correct ? "Correct" : "Review this clue"}</b> ·{" "}
              {why}
            </p>
            <button
              className="primary7"
              onClick={() => next(q % 3 === 2 ? null : q + 1)}
            >
              {q % 3 === 2 ? "View progress" : "Next case →"}
            </button>
          </div>
        )}
        <button onClick={() => next(null)}>Back to levels</button>
      </div>
    );
  }
  return (
    <div className="card7">
      <div className="line7">
        <b>
          Awareness score ·{" "}
          {done ? Math.round((right / done) * 100) + "%" : "—"}
        </b>
        <small>{done} / 9 ANSWERED</small>
      </div>
      <progress value={right} max="9" />
      <p>
        Each correct answer earns 10 XP. Your latest answer to each case counts.
        Master all nine for your certificate.
      </p>
      <div className="tiers7">
        {tiers.map((tier, i) => {
          let count = record.slice(i * 3, i * 3 + 3).filter(Boolean).length;
          return (
            <div key={tier}>
              <small>
                LEVEL 0{i + 1} · {count}/3
              </small>
              <h3>{tier}</h3>
              <p>
                {count === 3 ? "★ " + badges[i] : "Earn “" + badges[i] + "”"}
              </p>
              <button onClick={() => next(i * 3)}>Play level →</button>
            </div>
          );
        })}
      </div>
      {record.map((v, i) =>
        v === false ? (
          <button className="choice7" key={i} onClick={() => next(i)}>
            Review case {i + 1} · {lessons[i][3]}
          </button>
        ) : null,
      )}
      {right === 9 && (
        <>
          <label>
            Certificate name
            <input
              maxLength={50}
              value={name}
              onChange={(e) => rename(e.target.value)}
            />
          </label>
          <div className="cert7">
            <small>CRIME IN THE SKY / INVESTIGATION CENTER</small>
            <h2>Certificate of completion</h2>
            <h3>{name.trim() || "Rescue investigator"}</h3>
            <p>
              Completed all nine phishing awareness cases with a score of 100%.
            </p>
            <b>★ First responder　 ★ Link detective　 ★ Case closer</b>
            <p>{new Date().toLocaleDateString()} · Game achievement</p>
          </div>
          <button className="primary7" onClick={() => window.print()}>
            Print or save certificate as PDF
          </button>
        </>
      )}
    </div>
  );
}
