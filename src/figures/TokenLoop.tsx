/**
 * F3 station 4, "Watch a wrong answer get written": the loop a language model runs, one
 * pass per token, stepped through on a real recording (the Mars prompt). Each pass shows
 * what goes in (the prompt plus every token written so far), what comes out (the
 * recorded scores for the top candidates and everything else), and the top token
 * moving back into the input. Inspired by Transformer Explainer's step-through, but on
 * recorded numbers: nothing is computed here except sums and a product of recorded
 * probabilities.
 *
 * The prediction sits where the surprise is: after the first pass and before the
 * second. Once "Y" is written, is the model more or less sure of the next piece?
 */
import { useId, useRef, useState, type ReactNode } from "react";
import { CheckAnswerButton } from "../components/checks/CheckBar";
import { percent, showToken, type FanPosition } from "./NextTokenFanFormat";

export interface TokenLoopProps {
  prompt: string;
  positions: FanPosition[];
  /** Short model name, e.g. "Qwen2.5-1.5B-Instruct". */
  modelName: string;
  /** Entries in the model's token list (from its config; sourced in the registry). */
  vocabularySize: number;
  /** Shown after the last pass: the fact check and its source. */
  children?: ReactNode;
}

const CHOICES = [
  { id: "less", label: "Less sure than before: it's guessing now" },
  { id: "same", label: "About as sure as before" },
  { id: "more", label: "More sure than before" },
] as const;
type Choice = (typeof CHOICES)[number]["id"];

/** Like the fan's percent(), but never rounds a recorded 99.98% up to 100%. */
const pct = (p: number) => (p >= 0.995 && p < 1 ? `${(Math.floor(p * 10000) / 100).toFixed(2)}%` : percent(p));

const chosenP = (position: FanPosition) => position.top.find((c) => c.token === position.token)?.p ?? 0;

/** The recorded continuation's probability under the model's own scores: the product of each pick. */
export function sequenceProbability(positions: FanPosition[]): number {
  return positions.reduce((product, position) => product * chosenP(position), 1);
}

export function predictionVerdict(choice: Choice, first: number, second: number): string {
  const actual: Choice = second > first + 0.02 ? "more" : second < first - 0.02 ? "less" : "same";
  return choice === actual ? "You called it." : "It went the other way.";
}

export function TokenLoop({ prompt, positions, modelName, vocabularySize, children }: TokenLoopProps) {
  const id = useId();
  const [passes, setPasses] = useState(0);
  const [guess, setGuess] = useState<Choice | null>(null);
  const [locked, setLocked] = useState(false);
  const status = useRef<HTMLParagraphElement>(null);
  const total = positions.length;
  if (total < 2) return null;

  const written = positions.slice(0, passes);
  const current = passes > 0 ? positions[passes - 1]! : undefined;
  const listed = current ? current.top.reduce((sum, c) => sum + c.p, 0) : 0;
  const first = chosenP(positions[0]!);
  const second = chosenP(positions[1]!);
  // The prediction gates the second pass: experiment shape, predict before you run.
  const needsPrediction = passes === 1 && !locked;
  const done = passes === total;

  const run = (to: number) => {
    setPasses(to);
    window.requestAnimationFrame(() => status.current?.focus({ preventScroll: true }));
  };

  return (
    <div className="loop" aria-labelledby={`${id}-title`}>
      <p className="loop__title" id={`${id}-title`}>
        <span className="loop__tag mono">Loop</span> One pass of the model writes one token. Watch {total} passes write a reply.
      </p>

      <ol className="loop__machine">
        <li className="loop__stage">
          <p className="loop__label">{done ? "In: the prompt and every token it wrote" : `In for pass ${passes + 1}: the prompt${passes ? " + tokens so far" : ""}`}</p>
          <p className="loop__input">
            <span className="loop__prompt mono">{prompt}</span>
            {written.length > 0 && (
              <span className="loop__fed" aria-label={`plus the tokens it wrote: ${written.map((p) => showToken(p.token)).join(", ")}`}>
                {written.map((p, i) => (
                  <span key={i} className="loop__tile mono" data-new={i === passes - 1 || undefined}>
                    {showToken(p.token)}
                  </span>
                ))}
              </span>
            )}
          </p>
        </li>
        <li className="loop__stage loop__stage--model">
          <p className="loop__label">The model</p>
          <p className="loop__model">
            <span className="mono">{modelName}</span> scores all {vocabularySize.toLocaleString("en-US")} entries in its token list.
            Our recorder takes the top one.
          </p>
        </li>
        <li className="loop__stage">
          <p className="loop__label" id={`${id}-out`}>
            {current ? `Out: pass ${passes} of ${total}, top candidates` : "Out: nothing yet"}
          </p>
          {current ? (
            <ul className="fan__bars loop__bars" aria-labelledby={`${id}-out`}>
              {current.top.map((candidate) => (
                <li key={candidate.token} className="fan__bar" data-chosen={candidate.token === current.token || undefined}>
                  <span className="fan__token mono">{showToken(candidate.token)}</span>
                  <span className="fan__track" aria-hidden="true">
                    <span className="fan__fill" style={{ width: `${candidate.p * 100}%` }} />
                  </span>
                  <span className="fan__p mono">{pct(candidate.p)}</span>
                </li>
              ))}
              <li className="fan__bar fan__bar--rest">
                <span className="fan__token">All other tokens</span>
                <span className="fan__track" aria-hidden="true">
                  <span className="fan__fill" style={{ width: `${Math.max(0, 1 - listed) * 100}%` }} />
                </span>
                <span className="fan__p mono">{pct(Math.max(0, 1 - listed))}</span>
              </li>
            </ul>
          ) : (
            <p className="loop__empty">Run the first pass to see the model&apos;s scores.</p>
          )}
          {current && !done && (
            <p className="loop__back"><span aria-hidden="true">↺</span> The top token, <span className="mono">{showToken(current.token)}</span>, joins the input for the next pass.</p>
          )}
        </li>
      </ol>

      <p className="loop__status" role="status" tabIndex={-1} ref={status}>
        {current && (
          <>Pass {passes}: wrote <span className="mono">{showToken(current.token)}</span> at {pct(chosenP(current))}.</>
        )}
      </p>

      {needsPrediction ? (
        <fieldset className="loop__predict">
          <legend>
            <strong>Predict before pass 2.</strong> The model gave <span className="mono">{showToken(positions[0]!.token)}</span> {pct(first)}.
            With <span className="mono">{showToken(positions[0]!.token)}</span> now part of its input, how sure will it be about the next piece?
          </legend>
          <div className="mc-list">
            {CHOICES.map((choice) => (
              <label key={choice.id} className="mc-option">
                <input type="radio" name={`${id}-guess`} checked={guess === choice.id} onChange={() => setGuess(choice.id)} />
                <span>{choice.label}</span>
              </label>
            ))}
          </div>
          <CheckAnswerButton hint={guess === null ? "Pick one first" : undefined} onClick={() => { setLocked(true); run(2); }}>
            Run pass 2
          </CheckAnswerButton>
        </fieldset>
      ) : (
        <div className="loop__controls">
          {!done && (
            <button type="button" className="button" data-variant="primary" onClick={() => run(passes + 1)}>
              {passes === 0 ? "Run the first pass" : `Run pass ${passes + 1}`}
            </button>
          )}
          {passes >= 2 && !done && (
            <button type="button" className="button" onClick={() => run(total)}>Run to the end</button>
          )}
          {passes > 0 && (
            <button type="button" className="button" onClick={() => { setPasses(0); setGuess(null); setLocked(false); }}>Start over</button>
          )}
        </div>
      )}

      {locked && guess && passes >= 2 && (
        <p className="loop__verdict">
          {predictionVerdict(guess, first, second)} After writing <span className="mono">{showToken(positions[0]!.token)}</span>,
          it gave <span className="mono">{showToken(positions[1]!.token)}</span> <strong>{pct(second)}</strong>, up from {pct(first)}.
          The scores measure how well a piece fits the text so far, and after &ldquo;Y&rdquo; very few pieces fit.
        </p>
      )}

      {done && (
        <div className="loop__result">
          <p className="loop__label">Result</p>
          <p className="loop__reply mono">{positions.map((p) => p.token).join("")}</p>
          <ul className="loop__picks" aria-label="Each pass's pick">
            {positions.map((p, i) => (
              <li key={i}><span className="mono">{showToken(p.token)}</span> {pct(chosenP(p))}</li>
            ))}
          </ul>
          <p>
            Multiply the {total} picks and the model scored these {total} pieces, in this order, at about{" "}
            <strong>{Math.round(sequenceProbability(positions) * 100)}%</strong>. Every pass took a token it rated likely.
            None of them checked a fact.
          </p>
          {children}
        </div>
      )}
    </div>
  );
}
