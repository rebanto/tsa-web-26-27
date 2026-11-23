import { useState, type ReactNode, type SubmitEvent } from "react";
import { CONFIDENCE_LABELS, LENS_LABELS } from "../../core/contracts/vocab";
import { ETHICS_STEP_XP, FACTUAL_CORRECT_XP } from "../../core/scoring";
import { calibration, ethicsProfile, firstAnswers, xpBreakdown } from "../../core/selectors";
import { useProgressEvents } from "../../core/client-store";
import { CalibrationChart } from "./CalibrationChart";
import { BadgeArt } from "./BadgeArt";
import { badges as computeBadges } from "../../core/badges";

export function ProgressView({ startUrl, lessonIds, children }: { startUrl: string; lessonIds: readonly string[]; children: ReactNode }) {
  const { events, activeProfile, store } = useProgressEvents();
  const [exportOut, setExportOut] = useState("");
  const [importIn, setImportIn] = useState("");
  const [importMsg, setImportMsg] = useState("");
  const xp = xpBreakdown(events);
  const buckets = calibration(firstAnswers(events));
  const ethics = ethicsProfile(events);
  const sample = activeProfile === "sample";
  const badgeList = computeBadges(events, { lessonIds });
  const earnedCount = badgeList.filter((b) => b.earned).length;

  function handleImport(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      store.importCode(importIn);
      setImportIn("");
      setExportOut("");
      setImportMsg("Progress restored from code.");
    } catch {
      setImportMsg("That backup code is invalid or incomplete.");
    }
  }

  return (
    <div>
      {!sample && (
        <div className="progress-actions">
          {events.length === 0 && (
            <a className="button" data-variant="primary" href={startUrl}>Start lesson 1</a>
          )}
          <button type="button" className="button" onClick={() => store.setActive("sample")}>
            Preview Sample Student Profile
          </button>
        </div>
      )}

      <section className="progress-section" aria-labelledby="progress-course-title">
        <h2 id="progress-course-title">Course completion</h2>
        {children}
      </section>

      <section className="progress-section" aria-labelledby="progress-xp-title">
        <h2 className="visually-hidden" id="progress-xp-title">Experience points</h2>
        <p className="progress-xp mono">{xp.total} XP</p>
        <details>
          <summary>How this works</summary>
          <p>
            Each correct first answer earns {FACTUAL_CORRECT_XP} XP. An Ethics ruling earns {ETHICS_STEP_XP} XP
            for taking part. Confidence does not affect XP.
          </p>
          <p className="mono">
            {xp.factualRight} × {FACTUAL_CORRECT_XP} + {xp.rulings} × {ETHICS_STEP_XP} = {xp.total} XP
          </p>
          <p>A lesson counts as done once you finish its required checks, whatever your answers.</p>
        </details>
      </section>

      <section className="progress-section" aria-labelledby="progress-calibration-title">
        <h2 id="progress-calibration-title">Confidence calibration</h2>
        <p>Compare how sure {sample ? "the sample learner was" : "you were"} with how often the first answers were right.</p>
        <CalibrationChart buckets={buckets} label={sample ? "Sample" : "You"} />
        <details>
          <summary>Show the exact numbers</summary>
          <table className="data-table">
            <caption className="visually-hidden">Confidence buckets for {sample ? "the sample profile" : "your profile"}</caption>
            <thead>
              <tr>
                <th scope="col">Confidence</th>
                <th scope="col">Right</th>
                <th scope="col">Accuracy</th>
                <th scope="col">Score</th>
              </tr>
            </thead>
            <tbody>
              {buckets.map((b) => (
                <tr key={b.confidence}>
                  <th scope="row">{CONFIDENCE_LABELS[b.confidence]}</th>
                  <td>{b.correct} of {b.n}</td>
                  <td>{b.accuracy === null ? "—" : `${Math.round(b.accuracy * 100)}%`}</td>
                  <td>{b.meanScore === null ? "—" : b.meanScore.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Confidence scores average the rounded value of <code>100 × (1 + log₂₀ p)</code> for each answer.
            Here <var>p</var> is your reported confidence for a right answer, or 1 minus that confidence
            for a wrong answer. Confident mistakes cost more. A dash means there were no answers at that level.
          </p>
        </details>
      </section>

      <section className="progress-section" aria-labelledby="progress-ethics-title">
        <h2 id="progress-ethics-title">Ethics Profile</h2>
        {ethics.rulings === 0 ? (
          <p>Finish an Ethics ruling to see which lenses you chose.</p>
        ) : (
          <>
            <p>New evidence changed your call in {ethics.shifted} of {ethics.rulings} rulings.</p>
            <table className="data-table">
              <thead>
                <tr><th scope="col">Lens</th><th scope="col">Times chosen</th></tr>
              </thead>
              <tbody>
                {ethics.lenses.map(({ lens, count }) => (
                  <tr key={lens}><th scope="row">{LENS_LABELS[lens]}</th><td>{count}</td></tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>

      <section className="progress-section" aria-labelledby="progress-badges-title">
        <h2 id="progress-badges-title">Skill badges</h2>
        <p>
          {earnedCount} of {badgeList.length} earned. Badges reward understanding, not how much you click:
          right first answers, honest confidence, and changing your mind when the evidence changes.
        </p>
        <ul className="badge-grid">
          {badgeList.map((b) => (
            <li key={b.id} className="badge" data-earned={b.earned ? "" : undefined}>
              <BadgeArt id={b.id} />
              <div className="badge__text">
                <p className="badge__name">
                  {b.name}
                  <span className="badge__state">{b.earned ? <><span aria-hidden="true">✓ </span>Earned</> : "Not yet"}</span>
                </p>
                <p className="badge__criteria">{b.criteria}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="progress-section" aria-labelledby="progress-backup-title">
        <h2 id="progress-backup-title">Backup and restore</h2>
        <details>
          <summary>Move progress between devices</summary>
          <p>Copy a backup code to move your own progress. Restoring a code replaces the progress saved in this browser.</p>
          <div className="progress-backup">
            <button type="button" className="button" onClick={() => setExportOut(store.exportCode())}>
              Generate backup code
            </button>
            {exportOut && (
              <label>
                Your backup code
                <textarea readOnly rows={2} value={exportOut} onFocus={(event) => event.currentTarget.select()} />
              </label>
            )}
            <form className="progress-backup" onSubmit={handleImport}>
              <label>
                Paste a backup code
                <input type="text" value={importIn} onChange={(event) => setImportIn(event.target.value)} />
              </label>
              <button type="submit" className="button" disabled={!importIn.trim()}>Restore code</button>
              <p role="status">{importMsg}</p>
            </form>
          </div>
        </details>
      </section>
    </div>
  );
}
