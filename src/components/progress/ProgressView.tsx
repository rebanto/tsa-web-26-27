/**
 * WP2.4 Progress v1:
 * - Section completion bars (shipped lessons only)
 * - Correctness XP, separate from confidence calibration
 * - Confidence Calibration table/buckets
 * - Empty state CTA + Mine / Sample toggle + export/import progress code
 */
import { useState } from "react";
import { CONFIDENCE_LABELS, LENS_LABELS, SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { ETHICS_STEP_XP, FACTUAL_CORRECT_XP } from "../../core/scoring";
import { calibration, completion, ethicsProfile, firstAnswers, xpBreakdown } from "../../core/selectors";
import { useProgressEvents } from "../../core/client-store";
import { CalibrationChart } from "./CalibrationChart";
import { MasteryGrid, type GridLesson } from "./MasteryGrid";

export interface ProgressViewProps {
  shipped: Array<{ id: string; section: Section }>;
  /** Every lesson on this build, with its check ids, for the mastery grid. */
  lessons: GridLesson[];
}

export function ProgressView({ shipped, lessons }: ProgressViewProps) {
  const { events, activeProfile, store } = useProgressEvents();
  const [exportOut, setExportOut] = useState("");
  const [importIn, setImportIn] = useState("");
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const counts = completion(events, shipped);
  const xp = xpBreakdown(events);
  const answers = firstAnswers(events);
  const buckets = calibration(answers);
  const ethics = ethicsProfile(events);

  const handleImport = () => {
    try {
      store.importCode(importIn);
      setImportIn("");
      setImportMsg("Progress restored from code.");
    } catch {
      setImportMsg("That backup code is invalid or incomplete.");
    }
  };

  return (
    <div>
      <div className="comp-row" role="group" aria-label="Profile switcher">
        <button
          type="button"
          className="button"
          aria-pressed={activeProfile === "mine"}
          onClick={() => store.setActive("mine")}
        >
          Your progress
        </button>
        <button
          type="button"
          className="button"
          aria-pressed={activeProfile === "sample"}
          onClick={() => store.setActive("sample")}
        >
          Preview Sample Student Profile
        </button>
      </div>

      {events.length === 0 && (
        <div className="comp-box">
          <p className="check-card__prompt">Nothing recorded yet.</p>
          <p>
            Start with the 15-second warm-up on Home or open any section to see your completion bars,
            XP, and calibration update—or preview the Sample Student Profile above.
          </p>
          <a className="button" data-variant="primary" href="/">
            Start here
          </a>
        </div>
      )}

      <section className="widget-card widget-card--wide" aria-labelledby="mastery-title">
        <h2 id="mastery-title">Every check, one square each</h2>
        <MasteryGrid lessons={lessons} events={events} />
      </section>

      <div className="progress-grid">
        <section className="widget-card" aria-label="Section completion and XP">
          <h2>Completion &amp; XP</h2>
          <p>
            Total XP: <strong className="mono">{xp.total} XP</strong>
          </p>
          <ul className="prog-bars">
            {SECTIONS.map((sec) => {
              const c = counts[sec];
              const pct = c.total > 0 ? Math.round((c.done / c.total) * 100) : 0;
              return (
                <li key={sec}>
                  <div className="prog-bar__row">
                    <span>{SECTION_INFO[sec].name}</span>
                    <span className="mono">
                      {c.done} of {c.total}
                    </span>
                  </div>
                  <div
                    className="prog-bar__track"
                    role="progressbar"
                    aria-label={`${SECTION_INFO[sec].name} completion`}
                    aria-valuemin={0}
                    aria-valuemax={Math.max(c.total, 1)}
                    aria-valuetext={`${c.done} of ${c.total}`}
                    aria-valuenow={c.done}
                  >
                    <span className="prog-bar__fill" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <details className="how" style={{ marginTop: "var(--space-4)" }}>
            <summary className="how__summary">How this works</summary>
            <div className="how__body">
              <p>
                XP is computed from your saved answers every time, by one function. Only the first answer to each
                check counts, and confidence never changes it.
              </p>
              <pre className="xp-formula">
                <code>
                  {`XP = ${FACTUAL_CORRECT_XP} × first answers right
   + ${ETHICS_STEP_XP} × Ethics rulings`}
                </code>
              </pre>
              <p>With {activeProfile === "sample" ? "the sample profile" : "your answers"} so far:</p>
              <pre className="xp-formula">
                <code>
                  {`${xp.total} = ${FACTUAL_CORRECT_XP} × ${xp.factualRight} + ${ETHICS_STEP_XP} × ${xp.rulings}`}
                </code>
              </pre>
              <p>
                {xp.factualRight} of {xp.factualAnswered} first answers to factual checks were right. An Ethics
                ruling earns the same {ETHICS_STEP_XP} XP whatever position you take, because there is no right
                answer to a value judgment. Completion is separate again: a lesson is done once every check in it is
                answered, right or wrong. The amounts are product settings, not a measure of mastery.
              </p>
              <p className="mono">src/core/scoring.ts · src/core/selectors.ts</p>
            </div>
          </details>
        </section>

        <section className="widget-card" aria-label="Confidence calibration">
          <h2>Confidence Calibration</h2>
          <p>
            When you report 95%, how often are you right? Only first answers with a confidence
            choice count here. Ordinary checks do not add calibration data.
          </p>
          <div className="calibration-panel">
            <CalibrationChart buckets={buckets} label={activeProfile === "sample" ? "Sample" : "You"} />
          </div>
          <details className="how">
            <summary className="how__summary">Show the exact numbers</summary>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Confidence</th>
                <th scope="col">Checks</th>
                <th scope="col">Right</th>
                <th scope="col">Accuracy and score</th>
              </tr>
            </thead>
            <tbody>
              {buckets.map((b) => (
                <tr key={b.confidence}>
                  <th scope="row">{CONFIDENCE_LABELS[b.confidence]}</th>
                  <td className="mono">{b.n}</td>
                  <td className="mono">{b.correct}</td>
                  <td className="mono">
                    {b.n < 1
                      ? "not enough answers yet"
                      : `${Math.round((b.accuracy ?? 0) * 100)}%`}
                    {b.meanScore !== null && <div>Mean score: {b.meanScore.toFixed(1)} / 100</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </details>
          <details className="how">
            <summary className="how__summary">How the confidence score works</summary>
            <div className="how__body">
              <p>
                The separate score rounds <code>100 × (1 + log₂₀ p)</code> to the nearest whole
                number for each answer before averaging. If you were right, p is the confidence
                you reported. If you were wrong, p is 1 minus that confidence. It gives less credit for confident
                mistakes. It adds no XP and does not certify mastery. Read it with the number of
                checks; a few answers cannot establish a pattern.
              </p>
            </div>
          </details>
        </section>
        <section className="widget-card" aria-labelledby="ethics-profile-title">
          <h2 id="ethics-profile-title">Ethics Profile</h2>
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
      </div>

      <section className="widget-card" aria-label="Save or move progress between devices">
        <h2>Move progress between devices</h2>
        <p>No accounts needed. Copy a backup code to save or restore your own progress.</p>
        <div className="comp-row">
          <button
            type="button"
            className="button"
            onClick={() => setExportOut(store.exportCode())}
          >
            Generate backup code
          </button>
        </div>
        {exportOut && (
          <div style={{ marginBottom: "var(--space-3)" }}>
            <label htmlFor="export-code" className="visually-hidden">
              Your backup code
            </label>
            <textarea
              id="export-code"
              readOnly
              rows={2}
              value={exportOut}
              style={{ width: "100%", fontFamily: "var(--font-mono)" }}
            />
          </div>
        )}
        <div className="eliza-input-row">
          <label htmlFor="import-code" className="visually-hidden">
            Paste a backup code
          </label>
          <input
            id="import-code"
            type="text"
            placeholder="Paste backup code here"
            value={importIn}
            onChange={(e) => setImportIn(e.target.value)}
          />
          <button type="button" className="button" onClick={handleImport} disabled={!importIn.trim()}>
            Restore code
          </button>
        </div>
        {importMsg && (
          <p role="status" style={{ marginTop: "var(--space-2)" }}>
            {importMsg}
          </p>
        )}
      </section>
    </div>
  );
}
