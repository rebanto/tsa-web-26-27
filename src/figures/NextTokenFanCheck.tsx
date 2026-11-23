// cspell:ignore softmax logits argmax pretraining
/**
 * The step after the fan: likely is not checked. The learner commits to which
 * step of the loop verified the fact, then sees the real lines from the runner
 * that recorded this fan. Every number shown comes from the recording passed
 * in by NextTokenFan, which renders the provenance card beside it.
 */
import { useCallback, useId, useRef, useState, type ReactNode } from "react";
import { percent, showToken, type FanPosition } from "./NextTokenFanFormat";

/**
 * Copied from scripts/recordings/local_model.py, the script that recorded the
 * fan (tests check it is still there). This is the whole choice at each step.
 */
export const RECORDER_STEP = `logprobs = torch.log_softmax(result.logits[0, -1].to(torch.float64), dim=-1)
chosen = int(torch.argmax(logprobs))
if chosen in stop_ids:
    finish = "stop"
    break`;

const OPTIONS = [
  { id: "score", label: "Giving each possible next token a probability" },
  { id: "pick", label: "Picking the token with the highest probability" },
  { id: "none", label: "The loop never checked the fact" },
] as const;

export function NextTokenFanCheck({ positions, children }: { positions: FanPosition[]; children?: ReactNode }) {
  const name = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [guess, setGuess] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const focusResult = useCallback((element: HTMLParagraphElement | null) => element?.focus(), []);
  const first = positions[0]!;
  const firstP = first.top[0]!.p;

  return (
    <section className="fan-check" aria-labelledby={`${name}-title`}>
      <h3 className="fan-check__title" id={`${name}-title`} tabIndex={-1} ref={heading}>Did anything check the fact?</h3>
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
          <figure className="fan-check__code">
            <pre><code>{RECORDER_STEP}</code></pre>
            <figcaption>
              In scripts/recordings/local_model.py, the first line calculates the log probabilities.
              The second picks the highest one. If that token means “end of reply,” the loop stops.
            </figcaption>
          </figure>
          <p>
            The model gave <span className="mono">{showToken(first.token)}</span> {percent(firstP)} for the first
            token. We can check that answer separately.{" "}
            <a href="https://mairie06.paris.fr/pages/evolution-historique-9527">The City of Paris confirms it is France’s capital</a>.
          </p>
          {children && (
            <>
              <h4>What happens when the prompt assumes something false?</h4>
              {children}
              <p>
                The model supplied a name for an event that never happened.{" "}
                <a href="https://science.nasa.gov/mars/">NASA’s Mars overview documents robotic exploration of the planet</a>.
                The same token-picking loop wrote both replies.
              </p>
            </>
          )}
          <p className="fan__note">
            In pretraining, a model gets a smaller penalty when it gives more probability to the token that
            actually came next in the training text. The penalty is called log loss (−log p).{" "}
            <a href="https://web.stanford.edu/~jurafsky/slp3/7.pdf">See Jurafsky and Martin, chapter 7</a>.
            The confidence score on <a href="/progress/">Progress</a> uses the same kind of math.
            You earn XP for correct first answers.
          </p>
          <button type="button" className="button" onClick={() => { heading.current?.focus(); setRevealed(false); setGuess(null); }}>
            Make another guess
          </button>
        </>
      )}
    </section>
  );
}
