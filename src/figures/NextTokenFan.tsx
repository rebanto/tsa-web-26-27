/**
 * Next-token fan: a recorded model's real probabilities for each next token,
 * shown one step at a time. Predict → reveal → step through → see the remainder.
 *
 * The data are passed in from LessonView, which loads the recording and renders
 * its ProvenanceCard (passed here as children), so the model and date are
 * always on screen with the numbers. Probabilities are shown exactly as
 * recorded: never re-scaled, and the unlisted remainder is always shown.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export interface FanCandidate {
  token: string;
  p: number;
}
export interface FanPosition {
  token: string;
  top: FanCandidate[];
}
export interface NextTokenFanProps {
  prompt: string;
  positions: FanPosition[];
  /** Short model name for sentences such as "Qwen2.5-1.5B-Instruct gave it 57%". */
  modelName: string;
  recordedReply?: string;
  /** The provenance card, rendered on the server. */
  children?: ReactNode;
}

const END_TOKENS = new Set(["<|im_end|>", "<|endoftext|>", "<|eot_id|>"]);

/** Makes invisible parts of a token visible: a leading space, a newline, the end marker. */
export function showToken(token: string): string {
  if (END_TOKENS.has(token)) return "[end of reply]";
  return token.replace(/ /g, "_").replace(/\n/g, "↵");
}

export function percent(p: number): string {
  if (p >= 0.995) return `${(p * 100).toFixed(1)}%`;
  if (p >= 0.01) return `${Math.round(p * 100)}%`;
  return p >= 0.001 ? `${(p * 100).toFixed(1)}%` : "<0.1%";
}

export function NextTokenFan({ prompt, positions, modelName, recordedReply, children }: NextTokenFanProps) {
  const name = useId();
  const [guess, setGuess] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [step, setStep] = useState(0);
  const predictRef = useRef<HTMLFieldSetElement>(null);
  const verdictRef = useRef<HTMLParagraphElement>(null);
  const interacted = useRef(false);
  useEffect(() => {
    if (!interacted.current) return;
    if (revealed) verdictRef.current?.focus();
    else predictRef.current?.querySelector("input")?.focus();
  }, [revealed]);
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
      <p className="fan__prompt">
        <span className="fan__label">Prompt sent to the model</span>
        <span className="mono">{prompt}</span>
      </p>

      {!revealed ? (
        <fieldset className="fan__predict" ref={predictRef}>
          <legend>
            <strong>Predict.</strong> Which of these do you think the model rated most likely to come first?
          </legend>
          <div className="mc-list mc-list--radio">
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
          <button
            type="button"
            className="button"
            data-variant="primary"
            disabled={guess === null}
            onClick={() => {
              interacted.current = true;
              setRevealed(true);
            }}
          >
            Reveal the probabilities
          </button>
          {guess === null && <p className="small muted fan__hint">Pick an answer first</p>}
        </fieldset>
      ) : (
        <>
          {step === 0 && guess !== null && guessP !== undefined && (
            <p className="fan__verdict" role="status" ref={verdictRef} tabIndex={-1}>
              You picked <span className="mono">{showToken(guess)}</span>. {modelName} gave it{" "}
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

          <p className="fan__chart-title" id={`${name}-caption`}>
            Next token {step + 1} of {positions.length}: the model&apos;s top {shown.length} candidates
          </p>
          <div className="fan__axis" aria-hidden="true">
            <span className="fan__label">Probability</span>
            <div className="fan__ticks"><span>0%</span><span>50%</span><span>100%</span></div>
          </div>
          <ul className="fan__bars" aria-labelledby={`${name}-caption`}>
            {shown.map((candidate) => (
              <li key={candidate.token} className="fan__bar" data-chosen={candidate.token === position.token || undefined}>
                <span className="fan__token">
                  <span className="mono">{showToken(candidate.token)}</span>
                  {candidate.token === position.token && <small>Written</small>}
                </span>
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
            The model always wrote the most likely token (greedy decoding). _ marks a space that belongs to the token.
          </p>

          <div className="fan__controls">
            {!isLast ? (
              <button type="button" className="button" data-variant="primary" onClick={() => setStep(step + 1)}>
                <span>Write <span className="mono">{showToken(position.token)}</span>, then show the next token</span>
              </button>
            ) : (
              <p className="fan__done">
                Finished: <span className="mono">{showToken(positions.map((p) => p.token).join(""))}</span>. The model stopped
                when <span className="mono">[end of reply]</span> became its top choice.
              </p>
            )}
            <button
              type="button"
              className="button"
              onClick={() => {
                setStep(0);
                setRevealed(false);
                setGuess(null);
              }}
            >
              Start over
            </button>
          </div>
        </>
      )}
      {children}
      {revealed && recordedReply && (
        <div className="fan__reply" data-ai-example>
          <p className="fan__label">Recorded reply</p>
          <blockquote className="mono">{recordedReply}</blockquote>
        </div>
      )}
    </div>
  );
}
