/**
 * WP2.4 Progress v1:
 * - Section completion bars (shipped lessons only)
 * - Log-score XP with How this works formula
 * - Confidence Calibration table/buckets
 * - Empty state CTA + Mine / Sample toggle + export/import progress code
 */
import { useState } from "react";
import { CONFIDENCE_LABELS, CONFIDENCE_LEVELS, SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { scoreFactual } from "../../core/scoring";
import { calibration, completion, totalXp } from "../../core/selectors";
import { useProgressEvents } from "../../core/client-store";

export interface ProgressViewProps {
  shipped: Array<{ id: string; section: Section }>;
}

export function ProgressView({ shipped }: ProgressViewProps) {
  const { events, activeProfile, store } = useProgressEvents();
  const [exportOut, setExportOut] = useState("");
  const [importIn, setImportIn] = useState("");
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const counts = completion(events, shipped);
  const xp = totalXp(events);
  const answers = events.filter((e) => e.type === "check.answered");
  const buckets = calibration(answers);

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

      <div className="progress-grid">
        <section className="widget-card" aria-label="Section completion and XP">
          <h2>Completion &amp; XP</h2>
          <p>
            Total XP: <strong className="mono">{xp} XP</strong>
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
                  <div className="prog-bar__track" aria-hidden="true">
                    <span className="prog-bar__fill" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <details className="how" style={{ marginTop: "var(--space-4)" }}>
            <summary className="how__summary">How this works (XP formula)</summary>
            <div className="how__body">
              <p>
                Factual checks use the log score—a proper scoring rule from the same mathematical
                family as next-word training: <code>XP = 100 × (1 + log₂₀ p)</code>.
              </p>
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">You said</th>
                    <th scope="col">Right</th>
                    <th scope="col">Wrong</th>
                  </tr>
                </thead>
                <tbody>
                  {CONFIDENCE_LEVELS.map((level) => (
                    <tr key={level}>
                      <th scope="row">{CONFIDENCE_LABELS[level]}</th>
                      <td className="mono">{scoreFactual(level, true)}</td>
                      <td className="mono">{scoreFactual(level, false)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>

        <section className="widget-card" aria-label="Confidence calibration">
          <h2>Confidence Calibration</h2>
          <p>When you say Certain 95%, how often are you actually right?</p>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Confidence</th>
                <th scope="col">Checks</th>
                <th scope="col">Right</th>
                <th scope="col">Accuracy</th>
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
