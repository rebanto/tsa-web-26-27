import { useEffect, useRef, useState, type ReactNode } from "react";
import { getClientStore } from "../core/client-store";

export type AuthorshipSample =
  | { id: string; recording: string }
  | { id: string; excerpt: string; source: string; location: string };

interface Props {
  lessonId: string;
  samples: { id: string; synthetic: boolean }[];
  children?: ReactNode;
}

interface Guess {
  synthetic: boolean;
  correct: boolean;
}

/**
 * E1: guess who wrote each excerpt, the same call a detector makes. One tap
 * answers and reveals the origin; a scorecard keeps every call in view. The
 * first guess on each excerpt is recorded like any check answer.
 */
export function E1Authorship({ lessonId, samples, children }: Props) {
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const advance = useRef<HTMLButtonElement>(null);
  const currentGuess = guesses[index];
  const sample = samples[index];
  const finished = index === samples.length;
  const matched = guesses.filter(({ correct }) => correct).length;

  useEffect(() => {
    if (currentGuess) advance.current?.focus({ preventScroll: true });
  }, [currentGuess]);

  useEffect(() => {
    if (index > 0) heading.current?.focus({ preventScroll: true });
  }, [index]);

  function guess(synthetic: boolean) {
    if (!sample || currentGuess) return;
    const correct = synthetic === sample.synthetic;
    getClientStore().record({ type: "check.answered", at: Date.now(), lessonId, checkId: sample.id, correct });
    setGuesses([...guesses, { synthetic, correct }]);
  }

  return (
    <div className="authorship-game">
      <ol className="authorship-game__score" aria-label="Your calls">
        {samples.map((s, i) => {
          const g = guesses[i];
          const state = g ? (g.correct ? "match" : "miss") : i === index ? "current" : "todo";
          return (
            <li key={s.id} data-state={state}>
              <span aria-hidden="true">{g ? (g.correct ? "✓" : "✗") : i + 1}</span>
              <span className="visually-hidden">
                Excerpt {i + 1}: {g ? (g.correct ? "matched its origin" : "differed from its origin") : i === index ? "current" : "not yet judged"}
              </span>
            </li>
          );
        })}
      </ol>
      <h3 ref={heading} tabIndex={-1} className="authorship-game__heading">
        {finished ? `You matched ${matched} of ${samples.length}` : `Excerpt ${index + 1} of ${samples.length}`}
      </h3>
      {!finished && (
        <>
          <div className="authorship" data-current={index} data-revealed={Boolean(currentGuess)}>
            {children}
          </div>
          {currentGuess ? (
            <div className="authorship-game__reveal" role="status">
              <p>
                <strong>{sample?.synthetic ? "A model wrote this." : "A person wrote this."}</strong>{" "}
                {sample?.synthetic ? "It comes from a recorded model output." : "It comes from a published book."}{" "}
                {currentGuess.correct ? "Your call matched." : "Your call missed."}
              </p>
              <button ref={advance} type="button" className="button" data-variant="primary" onClick={() => setIndex(index + 1)}>
                {index + 1 === samples.length ? "See your scorecard" : "Next excerpt"} <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : (
            <div className="authorship-game__calls" role="group" aria-label="Who wrote this excerpt?">
              <p className="authorship-game__ask">Who wrote it?</p>
              <button type="button" className="authorship-game__call" onClick={() => guess(false)}>A person</button>
              <button type="button" className="authorship-game__call" onClick={() => guess(true)}>An AI model</button>
            </div>
          )}
        </>
      )}
      {finished && (
        <div className="authorship-game__done">
          <p>
            Three excerpts came from published books and three from one model. Each call used only the words on the page,
            which is all a text detector sees too. Your first calls count toward your progress.
          </p>
        </div>
      )}
    </div>
  );
}
