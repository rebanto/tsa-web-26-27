/**
 * STUB check renderer (WP1.3). Renders any registered check type so lessons
 * can mount real data before the engine exists. Multiple choice works end to
 * end, including the dial and the reveal; other types show their prompt and
 * payload. WP2.1 replaces this with the real check engine.
 */
import { useState } from "react";
import type { Check } from "../../core/contracts/checks";
import type { Confidence } from "../../core/contracts/vocab";
import { scoreFactual } from "../../core/scoring";
import { CheckBar } from "./CheckBar";
import { ConfidenceDial } from "./ConfidenceDial";

export interface CheckStubProps {
  check: Check;
  grading: "factual" | "ethics";
}

export function CheckStub({ check, grading }: CheckStubProps) {
  const [choice, setChoice] = useState<number | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [revealed, setRevealed] = useState(false);

  const payload = check.payload as { options?: string[]; answer?: number };
  const options = payload.options;
  const canAnswer = choice !== null && (grading === "ethics" || check.confidence !== true || confidence !== null);
  const correct = grading === "factual" && choice === payload.answer;

  return (
    <section className="check-stub" aria-label="Check">
      <p className="check-stub__type">
        {check.type} · {grading}
      </p>
      <p className="check-stub__prompt">{check.prompt}</p>
      {options ? (
        <fieldset className="mc-list" disabled={revealed}>
          <legend className="visually-hidden">Your answer</legend>
          {options.map((option, i) => (
            <label key={option} className="mc-option" data-result={revealed && grading === "factual" ? (i === payload.answer ? "correct" : i === choice ? "wrong" : undefined) : undefined}>
              <input type="radio" name={check.id} checked={choice === i} onChange={() => setChoice(i)} />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
      ) : (
        <pre className="check-stub__payload">{JSON.stringify(check.payload, null, 2)}</pre>
      )}
      {!revealed && (
        <div className="check-actions-boundary">
          <CheckBar active docked={choice !== null} hint={options && !canAnswer ? (choice === null ? "Pick an answer first" : "Choose how sure you are") : undefined}>
            {grading === "factual" && check.confidence === true && <ConfidenceDial value={confidence} onChange={setConfidence} />}
            <button type="button" className="button" data-variant="primary" disabled={!options || !canAnswer} onClick={() => setRevealed(true)}>
              Check answer
            </button>
          </CheckBar>
        </div>
      )}
      {revealed && (
        <div className="check-stub__reveal" role="status">
          {grading === "factual" ? (
            <p>
              <span className="status" data-status={correct ? "ok" : "bad"}>
                {correct ? "✓ Right" : "✗ Not quite"}
              </span>{" "}
              {check.explanation} ({scoreFactual(correct)} XP)
            </p>
          ) : (
            <>
              <p>
                <strong>What happened:</strong> {check.outcome}
              </p>
              <p>
                <strong>Strongest counter-argument:</strong> {check.counterArgument}
              </p>
            </>
          )}
        </div>
      )}
    </section>
  );
}
