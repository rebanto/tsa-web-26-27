/**
 * Next-token fan: a recorded model's real probabilities for each next token,
 * shown one step at a time. Predict → reveal → step through → see the remainder.
 *
 * LessonView renders this figure inside the recording's provenance card.
 * Probabilities are shown exactly as
 * recorded: never re-scaled, and the unlisted remainder is always shown.
 */
import { useEffect, useId, useRef, useState } from "react";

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
}

const END_TOKENS = new Set(["<|im_end|>", "<|endoftext|>", "<|eot_id|>"]);

/** Makes invisible parts of a token visible: a leading space, a newline, the end marker. */
export function showToken(token: string): string {
  if (END_TOKENS.has(token)) return "[end of reply]";
  return token.replace(/ /g, "␣").replace(/\n/g, "↵");
}

export function percent(p: number): string {
  if (p >= 0.995) return `${(p * 100).toFixed(1)}%`;
  if (p >= 0.01) return `${Math.round(p * 100)}%`;
  return p >= 0.001 ? `${(p * 100).toFixed(1)}%` : "<0.1%";
}

export function NextTokenFan({ prompt, positions, modelName }: NextTokenFanProps) {
  const name = useId();
  const [guess, setGuess] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const verdict = useRef<HTMLParagraphElement>(null);
  const prediction = useRef<HTMLFieldSetElement>(null);
  const focusAfterChange = useRef(false);

  useEffect(() => {
    if (!focusAfterChange.current) return;
    focusAfterChange.current = false;
    if (revealed) verdict.current?.focus();
    else prediction.current?.querySelector("input")?.focus();
  }, [revealed]);

  // Play: write one token about every second, like watching the model type.
  useEffect(() => {
    if (!playing || step >= positions.length - 1) return;
    const timer = window.setTimeout(() => {
      setStep((s) => Math.min(s + 1, positions.length - 1));
      if (step + 1 >= positions.length - 1) setPlaying(false);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [playing, step, positions.length]);
  const first = positions[0];
  if (!first) return null;
  const topChoice = first.top.reduce((best, candidate) => candidate.p > best.p ? candidate : best, first.top[0]!);

  // Alphabetical, so the order of the choices gives nothing away.
  const choices = [...first.top].sort((a, b) => a.token.localeCompare(b.token));
  const position = positions[step]!;
  const shown = position.top;
  const listed = shown.reduce((sum, candidate) => sum + candidate.p, 0);
  const remainder = Math.max(0, 1 - listed);
  const written = positions.slice(0, step).map((p) => showToken(p.token)).join("");
  const guessP = guess === null ? undefined : first.top.find((c) => c.token === guess)?.p;
  const isLast = step === positions.length - 1;

  return (
    <div className="fan">
      <p className="fan__prompt">
        <span className="fan__label">Prompt sent to the model</span>
        <span className="mono">{prompt}</span>
      </p>

      {!revealed ? (
        <fieldset className="fan__predict" ref={prediction}>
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
          <button
            type="button"
            className="button"
            data-variant="primary"
            disabled={guess === null}
            onClick={() => {
              focusAfterChange.current = true;
              setRevealed(true);
            }}
          >
            Reveal the probabilities
          </button>
        </fieldset>
      ) : (
        <>
          {step === 0 && guess !== null && guessP !== undefined && (
            <p className="fan__verdict" role="status" tabIndex={-1} ref={verdict}>
              You picked <span className="mono">{showToken(guess)}</span>. {modelName} gave it{" "}
              <strong>{percent(guessP)}</strong>
              {guess === topChoice.token ? ": its top choice." : `. Its top choice was ${showToken(topChoice.token)} at ${percent(topChoice.p)}.`}
            </p>
          )}

          <p className="fan__so-far">
            <span className="fan__label">Text so far</span>
            <span className="mono">
              {written || "(nothing yet)"}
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

          {positions.length > 1 && (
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
              <button type="button" className="button" data-variant="primary" onClick={() => { setPlaying(false); setStep(step + 1); }}>
                Write <span className="mono">{showToken(position.token)}</span>, then show the next token
              </button>
            ) : (
              <p className="fan__done">
                Recorded continuation: <span className="mono">{positions.map((p) => showToken(p.token)).join("")}</span>.{" "}
                {END_TOKENS.has(position.token) ? "The final token ends the reply." : "This is the last recorded token position."}
              </p>
            )}
            <button
              type="button"
              className="button"
              onClick={() => {
                focusAfterChange.current = true;
                setStep(0);
                setPlaying(false);
                setRevealed(false);
                setGuess(null);
              }}
            >
              Start over
            </button>
          </div>
        </>
      )}
    </div>
  );
}
