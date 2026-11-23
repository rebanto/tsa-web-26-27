import { useRef, useState, type ReactNode } from "react";
import { CheckBar } from "../components/checks/CheckBar";
import { ConfidenceDial } from "../components/checks/ConfidenceDial";
import { LessonChecks } from "../components/checks/LessonChecks";
import { getClientStore } from "../core/client-store";
import type { Check } from "../core/contracts/checks";
import type { Confidence } from "../core/contracts/vocab";

export type AuthorshipSample =
  | { id: string; recording: string }
  | { id: string; excerpt: string; source: string; location: string };

interface Props {
  lessonId: string;
  samples: { id: string; synthetic: boolean }[];
  checks: Check[];
  caseEvidence: { heading: string; fact: string; source?: string }[];
  children?: ReactNode;
}

interface Guess {
  correct: boolean;
  confidence: Confidence;
}

export function E1Authorship({ lessonId, samples, checks, caseEvidence, children }: Props) {
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [index, setIndex] = useState(0);
  const [synthetic, setSynthetic] = useState<boolean | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const currentGuess = guesses[index];
  const sample = samples[index];
  const finished = index === samples.length;

  function submit() {
    if (!sample || currentGuess || synthetic === null || confidence === null) return;
    const correct = synthetic === sample.synthetic;
    getClientStore().record({
      type: "check.answered", at: Date.now(), lessonId, checkId: sample.id, confidence, correct,
    });
    setGuesses([...guesses, { correct, confidence }]);
  }

  function next() {
    setSynthetic(null);
    setConfidence(null);
    setIndex(index + 1);
    heading.current?.focus();
  }

  return (
    <div>
      <h2 ref={heading} tabIndex={-1}>{finished ? "Case file · A detector flag" : `Excerpt ${index + 1} of ${samples.length}`}</h2>
      {!finished && (
        <>
          <div className="authorship" data-current={index} data-revealed={Boolean(currentGuess)}>
            {children}
          </div>
          <fieldset className="mc-list" disabled={Boolean(currentGuess)}>
            <legend className="check-card__prompt">Who wrote this excerpt?</legend>
            {[{ label: "A person", value: false }, { label: "An AI model", value: true }].map(({ label, value }) => (
              <label className="mc-option" key={label}>
                <input type="radio" name="authorship-guess" checked={synthetic === value}
                  onChange={() => setSynthetic(value)} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          {currentGuess ? (
            <div className="check-reveal">
              <p role="status">
                {sample?.synthetic ? "This excerpt came from a model recording." : "This excerpt came from a published human author."}
                {" "}{currentGuess.correct ? "Your guess matched its origin." : "Your guess differed from its origin."}
              </p>
              <button type="button" className="button" data-variant="primary" onClick={next}>
                {index + 1 === samples.length ? "Open the case file" : "Next excerpt"}
              </button>
            </div>
          ) : (
            <CheckBar active>
              <ConfidenceDial value={confidence} onChange={setConfidence} />
              <button type="button" className="button" data-variant="primary"
                disabled={confidence === null || synthetic === null} onClick={submit}>
                Reveal origin
              </button>
            </CheckBar>
          )}
        </>
      )}
      {finished && (
        <>
          <p>{guesses.filter(({ correct }) => correct).length} of {samples.length} guesses matched the known origins. Your first guesses count toward Confidence Calibration on Progress.</p>
          <p>These are short excerpts from published books and one model. The results describe these six guesses. The studies below tested actual detectors on different writing.</p>
          <ol className="case-timeline">
            {caseEvidence.map(({ heading: title, fact, source }, step) => (
              <li className="case-timeline__item" key={title}>
                <details className="how" open={step === 0 || undefined}>
                  <summary className="how__summary">{title}</summary>
                  <div className="how__body">
                    <p>{fact} {source && <a href={`/references/#${source}`}>Read the study</a>}</p>
                  </div>
                </details>
              </li>
            ))}
          </ol>
          <LessonChecks lessonId={lessonId} section="ethics" checks={checks} />
        </>
      )}
    </div>
  );
}
