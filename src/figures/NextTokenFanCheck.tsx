// cspell:ignore softmax logits argmax
/**
 * The step after the fan: likely is not checked. The learner commits to which
 * step of the loop verified the fact, then sees the real lines from the runner
 * that recorded this fan. Every number shown comes from the recording passed
 * in by NextTokenFan, which renders the provenance card beside it.
 */
import { useId, useState } from "react";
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
  { id: "score", label: "Scoring every possible next token" },
  { id: "pick", label: "Writing the token with the top score" },
  { id: "none", label: "Neither: no step looks anything up" },
] as const;

export function NextTokenFanCheck({ positions, modelName }: { positions: FanPosition[]; modelName: string }) {
  const name = useId();
  const [guess, setGuess] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const first = positions[0]!;
  const firstP = first.top[0]!.p;
  const reply = positions.map((p) => p.token).join("");
  const second = positions[1];

  return (
    <section className="fan-check" aria-labelledby={`${name}-title`}>
      <h3 className="fan-check__title" id={`${name}-title`}>Did anything check the fact?</h3>
      {!revealed ? (
        <fieldset className="fan__predict">
          <legend>
            The model wrote <span className="mono">{showToken(reply)}</span>. <strong>Predict.</strong> Which step
            in its loop checked that this is true?
          </legend>
          <div className="mc-list">
            {OPTIONS.map((option) => (
              <label key={option.id} className="mc-option">
                <input type="radio" name={name} checked={guess === option.id} onChange={() => setGuess(option.id)} />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          <button type="button" className="button" data-variant="primary" disabled={guess === null} onClick={() => setRevealed(true)}>
            Show the loop that wrote it
          </button>
        </fieldset>
      ) : (
        <>
          <p className="fan__verdict" role="status">
            {guess === "none" ? "Right: neither step checks anything." : "Neither step checks anything."} These lines,
            from the script that recorded this fan, are the whole choice at every step:
          </p>
          <figure className="fan-check__code">
            <pre><code>{RECORDER_STEP}</code></pre>
            <figcaption>
              scripts/recordings/local_model.py: score every token in the vocabulary, write the top one, stop when the
              top one is <span className="mono">[end of reply]</span>.
            </figcaption>
          </figure>
          <p>
            Here the top token was also true. {modelName} gave <span className="mono">{showToken(first.token)}</span>{" "}
            {percent(firstP)} because its training made that the expected continuation, not because it looked anything up.
            {second?.top[1] && (
              <>
                {" "}Even the next token was a weighted choice: <span className="mono">{showToken(second.top[0]!.token)}</span>{" "}
                {percent(second.top[0]!.p)}, <span className="mono">{showToken(second.top[1].token)}</span>{" "}
                {percent(second.top[1].p)}.
              </>
            )}
          </p>
          <p>
            Ask about something rare, or something that doesn’t exist, and the same lines still write the
            top-scoring token, just as fluently. That is how a model can state a fact, a citation or a policy that
            isn’t real. Likely isn’t the same as true.
          </p>
          <p className="fan__note">
            Where the probabilities come from: next-word training scores a model on the probability it gave the token
            that actually came next in its training text, using log loss (−log p), and adjusts it to raise that
            probability (Jurafsky &amp; Martin, <cite>Speech and Language Processing</cite>). It rewards matching text,
            not checking facts. The confidence score on <a href="/progress/">Progress</a> is a log score from the same
            mathematical family; XP is separate and counts only correct first answers.
          </p>
          <button type="button" className="button" onClick={() => { setRevealed(false); setGuess(null); }}>
            Try this step again
          </button>
        </>
      )}
    </section>
  );
}
