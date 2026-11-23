/**
 * Next-token fan: a recorded model's real probabilities for each next token,
 * shown one step at a time. Predict → reveal → step through → see the remainder.
 *
 * The data are passed in from LessonView, which loads the recording and renders
 * its ProvenanceCard (passed here as children), so the raw reply can appear
 * when the learner finishes stepping through F3. Probabilities are shown as
 * recorded: never re-scaled, and the unlisted remainder is always shown.
 */
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { CheckAnswerButton } from "../components/checks/CheckBar";
import { ConfidenceDial } from "../components/checks/ConfidenceDial";
import { CONFIDENCE_LABELS, type Confidence } from "../core/contracts/vocab";
import { NextTokenFanCheck } from "./NextTokenFanCheck";
import { isEndToken, percent, showToken, type FanCandidate, type FanPosition } from "./NextTokenFanFormat";

export { percent, showToken, type FanCandidate, type FanPosition } from "./NextTokenFanFormat";

/** The highest-probability candidate (the recorded list is not guaranteed to be sorted). */
const topOf = (top: FanCandidate[]) => top.reduce((best, c) => (c.p > best.p ? c : best), top[0]!);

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
  provenance?: ReactNode;
}

export function NextTokenFan({
  prompt, positions, modelName, confidence: askConfidence = false, checkStep = false, children, comparison, provenance,
}: NextTokenFanProps) {
  const name = useId();
  const promptDisplay = useRef<HTMLParagraphElement>(null);
  const [guess, setGuess] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Play (explore mode only): write one token about every second, like watching the model type.
  useEffect(() => {
    if (!playing || step >= positions.length - 1) return;
    const timer = window.setTimeout(() => {
      setStep((s) => Math.min(s + 1, positions.length - 1));
      if (step + 1 >= positions.length - 1) setPlaying(false);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [playing, step, positions.length]);
  const focusReadout = useCallback((element: HTMLParagraphElement | null) => {
    if (checkStep) element?.focus();
  }, [checkStep]);
  const focusPrediction = useCallback((element: HTMLFieldSetElement | null) => {
    element?.querySelector("input")?.focus();
  }, []);
  const first = positions[0];
  if (!first) return null;

  const position = positions[step]!;
  // Alphabetical, so the order of the choices gives nothing away.
  const options = checkStep ? position : first;
  const choices = [...options.top].sort((a, b) => a.token.localeCompare(b.token));
  const needsConfidence = askConfidence && step === 0;
  const shown = position.top;
  const listed = shown.reduce((sum, candidate) => sum + candidate.p, 0);
  const remainder = Math.max(0, 1 - listed);
  const written = positions.slice(0, step).map((p) => showToken(p.token)).join("");
  const top = topOf(options.top);
  const guessP = guess === null ? undefined : options.top.find((c) => c.token === guess)?.p;
  const isLast = step === positions.length - 1;

  return (
    <div className="fan">
      <p className="fan__prompt" tabIndex={checkStep ? -1 : undefined} ref={promptDisplay}>
        <span className="fan__label">Prompt sent to the model</span>
        <span className="mono">{prompt}</span>
      </p>

      {checkStep && step > 0 && (
        <p className="fan__so-far">
          <span className="fan__label">Text so far</span>
          <span className="mono">{written}</span>
        </p>
      )}
      {!revealed ? (
        <fieldset className="fan__predict" ref={checkStep && step > 0 ? focusPrediction : undefined}>
          <legend>
            <strong>Predict.</strong> Which of these do you think the model rated most likely to come {step === 0 ? "first" : "next"}?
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
          {needsConfidence && <ConfidenceDial value={confidence} onChange={setConfidence} />}
          <CheckAnswerButton
            hint={guess === null ? "Pick a token first" : needsConfidence && confidence === null ? "Choose how sure you are" : undefined}
            onClick={() => setRevealed(true)}
          >
            Reveal the probabilities
          </CheckAnswerButton>
          {needsConfidence && <p className="fan__note">Your guess stays on this page. It is not saved or scored.</p>}
        </fieldset>
      ) : (
        <>
          {(step === 0 || checkStep) && guess !== null && guessP !== undefined && (
            <p className="fan__verdict" role="status" tabIndex={checkStep ? -1 : undefined}
              ref={isLast ? undefined : focusReadout}>
              You picked <span className="mono">{showToken(guess)}</span>
              {needsConfidence && confidence !== null && <>, {CONFIDENCE_LABELS[confidence]} sure</>}. {modelName} gave it{" "}
              <strong>{percent(guessP)}</strong>
              {guess === top.token ? ": its top choice." : `. Its top choice was ${showToken(top.token)} at ${percent(top.p)}.`}
            </p>
          )}

          {(!checkStep || step === 0) && <p className="fan__so-far">
            <span className="fan__label">Text so far</span>
            <span className="mono">
              {written || "(nothing yet)"}
              <span className="fan__cursor" aria-hidden="true">▍</span>
            </span>
          </p>}

          <div className="fan__recording" data-ai-example>
            <p className="fan__label" id={`${name}-caption`}>
              Next token {step + 1} of {positions.length}: the model&apos;s top {shown.length} candidates
            </p>
            <ul className="fan__bars" aria-labelledby={`${name}-caption`}>
              {shown.map((candidate) => (
                <li key={candidate.token} className="fan__bar" data-chosen={candidate.token === position.token || undefined}>
                  <span className="fan__token mono">{showToken(candidate.token)}</span>
                  <span className="fan__track" aria-hidden="true">
                    <span className="fan__fill" style={{ width: `${candidate.p * 100}%` }} />
                  </span>
                  <span className="fan__p mono">{percent(candidate.p)}</span>
                </li>
              ))}
              <li className="fan__bar fan__bar--rest">
                <span className="fan__token">All other tokens</span>
                <span className="fan__track" aria-hidden="true">
                    <span className="fan__fill" style={{ width: `${remainder * 100}%` }} />
                </span>
                <span className="fan__p mono">{percent(remainder)}</span>
              </li>
            </ul>
            <p className="fan__note">
              In this recording, the model chose the most likely token at each step (greedy decoding).
              ␣ is a space that belongs to the token.
            </p>

            {provenance}
          </div>

          {!checkStep && positions.length > 1 && (
            <div className="fan__scrub">
              <button
                type="button"
                className="fan__play"
                aria-pressed={playing}
                aria-label={playing ? "Pause" : isLast ? "Replay from the start" : "Play: write one token at a time"}
                onClick={() => {
                  if (isLast) setStep(0);
                  setPlaying(!playing || isLast);
                }}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  {playing ? <path d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" /> : <path d="M5 3l12 7-12 7z" />}
                </svg>
              </button>
              <label className="visually-hidden" htmlFor={`${name}-scrub`}>
                Token position
              </label>
              <input
                id={`${name}-scrub`}
                className="fan__range"
                type="range"
                min={0}
                max={positions.length - 1}
                step={1}
                value={step}
                aria-valuetext={`Token ${step + 1} of ${positions.length}`}
                onChange={(e) => {
                  setPlaying(false);
                  setStep(Number(e.target.value));
                }}
              />
              <span className="fan__pos mono" aria-hidden="true">
                {step + 1}/{positions.length}
              </span>
            </div>
          )}

          <div className="fan__controls">
            {!isLast ? (
              <button type="button" className="button" data-variant="primary" onClick={() => {
                setPlaying(false);
                if (checkStep) {
                  setGuess(null);
                  setRevealed(false);
                }
                setStep(step + 1);
              }}>
                Write <span className="mono">{showToken(position.token)}</span>, then {checkStep ? "predict" : "show"} the next token
              </button>
            ) : (
              <p className="fan__done" tabIndex={checkStep ? -1 : undefined} ref={focusReadout}>
                {!checkStep && <>Recorded continuation: <span className="mono">{positions.map((p) => showToken(p.token)).join("")}</span>. </>}
                {isEndToken(position.token)
                  ? <>The model stopped when <span className="mono">[end of reply]</span> became its top choice.</>
                  : "This is the last recorded token position."}
              </p>
            )}
            <button
              type="button"
              className="button"
              onClick={() => {
                if (checkStep) promptDisplay.current?.focus();
                setStep(0);
                setPlaying(false);
                setRevealed(false);
                setGuess(null);
                setConfidence(null);
              }}
            >
              Start over
            </button>
          </div>
          {checkStep && isLast && <>
            {children}
            <NextTokenFanCheck positions={positions}>{comparison}</NextTokenFanCheck>
          </>}
        </>
      )}
      {!checkStep && children}
    </div>
  );
}
