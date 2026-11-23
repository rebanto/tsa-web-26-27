/**
 * Next-token fan: a recorded model's real probabilities for each next token,
 * shown one step at a time. Predict → reveal → step through → see the remainder.
 *
 * The data are passed in from LessonView, which loads the recording and renders
 * its ProvenanceCard (passed here as children), so the model and date are
 * always on screen with the numbers. Probabilities are shown exactly as
 * recorded: never re-scaled, and the unlisted remainder is always shown.
 */
import { useCallback, useId, useRef, useState, type ReactNode } from "react";
import { ConfidenceDial } from "../components/checks/ConfidenceDial";
import { CONFIDENCE_LABELS, type Confidence } from "../core/contracts/vocab";
import { NextTokenFanCheck } from "./NextTokenFanCheck";
import { percent, showToken, type FanPosition } from "./NextTokenFanFormat";

export { percent, showToken, type FanCandidate, type FanPosition } from "./NextTokenFanFormat";

export interface NextTokenFanProps {
  prompt: string;
  positions: FanPosition[];
  /** Short model name for sentences such as "Qwen2.5-1.5B-Instruct gave it 57%". */
  modelName: string;
  /** Ask how sure the learner is (the shared dial) before the fan opens. Not saved or scored. */
  confidence?: boolean;
  /** After the last token, ask which step checked the fact (F3's hallucination step). */
  checkStep?: boolean;
  /** The provenance card, rendered on the server. */
  children?: ReactNode;
  /** Optional second provenance card for the fact-check step. */
  comparison?: ReactNode;
}

export function NextTokenFan({
  prompt, positions, modelName, confidence: askConfidence = false, checkStep = false, children, comparison,
}: NextTokenFanProps) {
  const name = useId();
  const promptDisplay = useRef<HTMLParagraphElement>(null);
  const [guess, setGuess] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [step, setStep] = useState(0);
  const focusFinished = useCallback((element: HTMLParagraphElement | null) => {
    if (checkStep) element?.focus();
  }, [checkStep]);
  const first = positions[0];
  if (!first) return null;

  // Alphabetical, so the order of the choices gives nothing away.
  const choices = [...first.top].sort((a, b) => a.token.localeCompare(b.token));
  const position = positions[step]!;
  const shown = position.top;
  const listed = shown.reduce((sum, candidate) => sum + candidate.p, 0);
  const remainder = Math.max(0, 1 - listed);
  const written = positions.slice(0, step).map((p) => p.token).join("");
  const guessP = guess === null ? undefined : first.top.find((c) => c.token === guess)?.p;
  const isLast = step === positions.length - 1;

  return (
    <div className="fan">
      <p className="fan__prompt" tabIndex={checkStep ? -1 : undefined} ref={promptDisplay}>
        <span className="fan__label">Prompt sent to the model</span>
        <span className="mono">{prompt}</span>
      </p>

      {!revealed ? (
        <fieldset className="fan__predict">
          <legend>
            <strong>Predict.</strong> Which of these do you think the model rated most likely to come first?
          </legend>
          <div className="mc-list">
            {choices.map((choice) => (
              <label key={choice.token} className="mc-option">
                <input
                  type="radio"
                  name={name}
                  checked={guess === choice.token}
                  onChange={() => setGuess(choice.token)}
                />
                <span className="mono">{showToken(choice.token)}</span>
              </label>
            ))}
          </div>
          {askConfidence && <ConfidenceDial value={confidence} onChange={setConfidence} />}
          <button
            type="button"
            className="button"
            data-variant="primary"
            disabled={guess === null || (askConfidence && confidence === null)}
            onClick={() => setRevealed(true)}
          >
            Reveal the probabilities
          </button>
          {askConfidence && <p className="fan__note">Your guess stays on this page. It is not saved or scored.</p>}
        </fieldset>
      ) : (
        <>
          {step === 0 && guess !== null && guessP !== undefined && (
            <p className="fan__verdict" role="status">
              You picked <span className="mono">{showToken(guess)}</span>
              {askConfidence && confidence !== null && <>, {CONFIDENCE_LABELS[confidence]} sure</>}. {modelName} gave it{" "}
              <strong>{percent(guessP)}</strong>
              {guess === first.token ? ": its top choice." : `. Its top choice was ${showToken(first.token)} at ${percent(first.top[0]!.p)}.`}
            </p>
          )}

          <p className="fan__so-far">
            <span className="fan__label">Text so far</span>
            <span className="mono">
              {written ? showToken(written) : "(nothing yet)"}
              <span className="fan__cursor" aria-hidden="true">▍</span>
            </span>
          </p>

          <p className="fan__label" id={`${name}-caption`}>
            Next token {step + 1} of {positions.length}: the model&apos;s top {shown.length} candidates
          </p>
          <ul className="fan__bars" aria-labelledby={`${name}-caption`}>
            {shown.map((candidate) => (
              <li key={candidate.token} className="fan__bar" data-chosen={candidate.token === position.token || undefined}>
                <span className="fan__token mono">{showToken(candidate.token)}</span>
                <span className="fan__track" aria-hidden="true">
                  <span className="fan__fill" style={{ width: `${Math.max(candidate.p * 100, 0.5)}%` }} />
                </span>
                <span className="fan__p mono">{percent(candidate.p)}</span>
              </li>
            ))}
            <li className="fan__bar fan__bar--rest">
              <span className="fan__token">All other tokens</span>
              <span className="fan__track" aria-hidden="true">
                <span className="fan__fill" style={{ width: `${Math.max(remainder * 100, 0.5)}%` }} />
              </span>
              <span className="fan__p mono">{percent(remainder)}</span>
            </li>
          </ul>
          <p className="fan__note">
            Highlighted: the token the model actually wrote. It always took the most likely one (greedy decoding).
            ␣ is a space that belongs to the token.
          </p>

          <div className="fan__controls">
            {!isLast ? (
              <button type="button" className="button" data-variant="primary" onClick={() => setStep(step + 1)}>
                Write <span className="mono">{showToken(position.token)}</span>, then show the next token
              </button>
            ) : (
              <p className="fan__done" tabIndex={checkStep ? -1 : undefined} ref={focusFinished}>
                Finished: <span className="mono">{showToken(positions.map((p) => p.token).join(""))}</span>. The model stopped
                when <span className="mono">[end of reply]</span> became its top choice.
              </p>
            )}
            <button
              type="button"
              className="button"
              onClick={() => {
                if (checkStep) promptDisplay.current?.focus();
                setStep(0);
                setRevealed(false);
                setGuess(null);
                setConfidence(null);
              }}
            >
              Start over
            </button>
          </div>
          {checkStep && isLast && <NextTokenFanCheck positions={positions}>{comparison}</NextTokenFanCheck>}
        </>
      )}
      {children}
    </div>
  );
}
