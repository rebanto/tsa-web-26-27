/**
 * StepTry: a practice question inside a "Try it" step. Never scored or saved.
 * Every option has its own feedback, so a wrong pick re-teaches the idea
 * ("why not") instead of only marking it wrong, and the learner can try again.
 * A right answer dispatches `syw:step-done` (bubbling), which opens a gated
 * LessonStep's Next button.
 *
 * Usage: <StepTry client:visible prompt="…" options={[{ label, feedback, correct? }]} hint="…" />
 * Feedback is plain text; keep it to one or two sentences that say why.
 */
import { useId, useRef, useState } from "react";

export interface StepTryOption {
  label: string;
  /** Why this option is right, or what idea it misses (re-teaches). */
  feedback: string;
  correct?: boolean;
}

export interface StepTryProps {
  prompt: string;
  options: StepTryOption[];
  /** Shown under the prompt before any answer: where to look. */
  hint?: string;
}

export function StepTry({ prompt, options, hint }: StepTryProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [tried, setTried] = useState<number[]>([]);
  const last = tried.at(-1);
  const solved = tried.some((i) => options[i]?.correct);
  const pick = (i: number) => {
    if (solved) return;
    setTried((prev) => (prev.includes(i) ? prev : [...prev, i]));
    if (options[i]?.correct) {
      root.current?.dispatchEvent(new CustomEvent("syw:step-done", { bubbles: true }));
    }
  };
  const current = last === undefined ? undefined : options[last];
  return (
    <div className="step-try" ref={root} role="group" aria-labelledby={`${id}-prompt`}>
      <p className="step-try__prompt" id={`${id}-prompt`}>
        {prompt}
      </p>
      {hint && !solved && <p className="step-try__hint">{hint}</p>}
      <div className="step-try__options">
        {options.map((option, i) => {
          const result = tried.includes(i) ? (option.correct ? "right" : "wrong") : undefined;
          return (
            <button
              key={option.label}
              type="button"
              className="step-try__option"
              data-result={result}
              aria-pressed={tried.includes(i)}
              disabled={solved && !option.correct}
              onClick={() => pick(i)}
            >
              <span className="step-try__mark" aria-hidden="true">
                {result === "right" ? "✓" : result === "wrong" ? "✗" : String.fromCharCode(65 + i)}
              </span>
              <span>
                {option.label}
                {result && <span className="sr-only">{result === "right" ? " (right)" : " (not quite)"}</span>}
              </span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {current && (
          <p className="step-try__feedback" data-result={current.correct ? "right" : "wrong"}>
            <strong>{current.correct ? "✓ Right. " : "✗ Not quite. "}</strong>
            {current.feedback}
            {!current.correct && " Try another answer."}
          </p>
        )}
      </div>
    </div>
  );
}
