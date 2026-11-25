/**
 * The step after the fan: likely is not checked. The learner commits to which
 * step of the loop verified the fact, then compares the two recordings.
 */
import { useCallback, useId, useState, type ReactNode } from "react";
import { percent, showToken, type FanPosition } from "./NextTokenFanFormat";

const OPTIONS = [
  { id: "score", label: "Giving each possible next token a probability" },
  { id: "pick", label: "Picking the token with the highest probability" },
  { id: "none", label: "The loop never checked the fact" },
] as const;

export function NextTokenFanCheck({ positions, children }: { positions: FanPosition[]; children?: ReactNode }) {
  const name = useId();
  const [guess, setGuess] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const focusResult = useCallback((element: HTMLParagraphElement | null) => element?.focus(), []);
  const first = positions[0]!;
  const firstP = first.top[0]!.p;

  return (
    <section className="fan-check" aria-labelledby={`${name}-title`}>
      <h3 className="fan-check__title" id={`${name}-title`}>Did anything check the fact?</h3>
      {!revealed ? (
        <fieldset className="fan__predict">
          <legend>Which step, if any, checked that Paris is the capital of France?</legend>
          <div className="mc-list">
            {OPTIONS.map((option) => (
              <label key={option.id} className="mc-option">
                <input type="radio" name={name} checked={guess === option.id} onChange={() => setGuess(option.id)} />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          <button type="button" className="button" data-variant="primary" disabled={guess === null} onClick={() => setRevealed(true)}>
            See what the recorder did
          </button>
        </fieldset>
      ) : (
        <>
          <p className="fan__verdict" tabIndex={-1} ref={focusResult}>
            {guess === "none" ? "Right. " : ""}The recorder checked which token had the highest probability.
            That was its only test before writing a token or stopping.
          </p>
          <p>
            The model gave <span className="mono">{showToken(first.token)}</span> {percent(firstP)} for the first
            token. We can check that answer separately.{" "}
            <a href="https://mairie06.paris.fr/pages/evolution-historique-9527">The City of Paris confirms it is France's capital</a>.
          </p>
          {children && (
            <>
              <h4>What happens when the prompt assumes something false?</h4>
              {children}
              <p>
                The model supplied a name for an event that never happened.{" "}
                <a href="https://science.nasa.gov/mars/">NASA's Mars overview documents robotic exploration of the planet</a>.
                The same token-picking loop wrote both replies.
              </p>
            </>
          )}
        </>
      )}
    </section>
  );
}
