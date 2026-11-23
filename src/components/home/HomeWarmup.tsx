/**
 * WP2.4 Home 15-second warm-up ("Rules or Learned?"):
 * 4 cards, one at a time, with the Confidence Dial in the check bar, and a
 * one-line calibration readout after card 4. Answers count toward progress.
 * Also supports 1-click Sample Student Profile preview.
 */
import { useState } from "react";
import type { Confidence } from "../../core/contracts/vocab";
import { scoreFactual } from "../../core/scoring";
import { getClientStore } from "../../core/client-store";
import { CheckBar } from "../checks/CheckBar";
import { ConfidenceDial } from "../checks/ConfidenceDial";

interface WarmupCard {
  id: string;
  label: string;
  answer: "rules" | "learned";
  why: string;
}

const WARMUP_CARDS: WarmupCard[] = [
  {
    id: "warmup-calculator",
    label: "Scientific calculator solving 24 × 17",
    answer: "rules",
    why: "Every step follows fixed arithmetic instructions written by programmers.",
  },
  {
    id: "warmup-spam",
    label: "Email spam filter catching unfamiliar scam phrases",
    answer: "learned",
    why: "Trained on examples marked spam or safe so it spots new patterns.",
  },
  {
    id: "warmup-thermostat",
    label: "Hallway thermostat turning heat on below 68°F",
    answer: "rules",
    why: "Follows one hard-coded rule: if temperature < 68, heat on.",
  },
  {
    id: "warmup-autocomplete",
    label: "Phone keyboard suggesting your next word",
    answer: "learned",
    why: "Predicts likely next words from patterns learned across text examples.",
  },
];

export function HomeWarmup() {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<"rules" | "learned" | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [history, setHistory] = useState<Array<{ confidence: Confidence; correct: boolean }>>([]);

  const finished = index >= WARMUP_CARDS.length;
  const card = WARMUP_CARDS[index];

  const submitCard = () => {
    if (!card || pick === null || confidence === null || revealed) return;
    const correct = pick === card.answer;
    setRevealed(true);
    setHistory((prev) => [...prev, { confidence, correct }]);
    getClientStore().record({
      type: "check.answered",
      at: Date.now(),
      lessonId: "home-warmup",
      checkId: card.id,
      confidence,
      correct,
    });
  };

  const nextCard = () => {
    setIndex((i) => i + 1);
    setPick(null);
    setConfidence(null);
    setRevealed(false);
  };

  const certainCalls = history.filter((h) => h.confidence === 0.95);
  const certainRight = certainCalls.filter((h) => h.correct).length;
  const totalRight = history.filter((h) => h.correct).length;

  return (
    <section className="comp-box warmup" aria-labelledby="warmup-title">
      <div className="warmup__head">
        <h2 id="warmup-title" className="warmup__title">
          Try one in 15 seconds
        </h2>
        <span className="warmup__steps" aria-label={!finished ? `Card ${index + 1} of ${WARMUP_CARDS.length}` : "Done"}>
          {WARMUP_CARDS.map((c, i) => (
            <span
              key={c.id}
              className="warmup__step"
              data-state={i < index || finished ? "done" : i === index ? "current" : undefined}
            />
          ))}
        </span>
      </div>

      {!finished && card ? (
        <>
          <p className="warmup__ask">Does it follow rules a person wrote, or patterns it learned from examples?</p>
          <p className="warmup__item">{card.label}</p>
          <div className="choice-group" role="group" aria-label="Pick rules or learned">
            <button
              type="button"
              className="button"
              aria-pressed={pick === "rules"}
              disabled={revealed}
              onClick={() => setPick("rules")}
            >
              Hand-written rules
            </button>
            <button
              type="button"
              className="button"
              aria-pressed={pick === "learned"}
              disabled={revealed}
              onClick={() => setPick("learned")}
            >
              Learned from examples
            </button>
          </div>
          <CheckBar active={!revealed}>
            <ConfidenceDial value={confidence} onChange={setConfidence} disabled={revealed} />
            {!revealed ? (
              <button
                type="button"
                className="button"
                data-variant="primary"
                disabled={pick === null || confidence === null}
                onClick={submitCard}
              >
                Check answer
              </button>
            ) : (
              <button type="button" className="button" data-variant="primary" onClick={nextCard}>
                {index + 1 < WARMUP_CARDS.length ? "Next card" : "See how you did"}
              </button>
            )}
          </CheckBar>
          {revealed && confidence !== null && (
            <div className="check-reveal" role="status">
              <p>
                <span className="status" data-status={pick === card.answer ? "ok" : "bad"}>
                  {pick === card.answer ? "✓ Right" : "✗ Not quite"}
                </span>{" "}
                {card.why} <span className="mono">+{scoreFactual(pick === card.answer)} XP</span>
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="warmup__done" role="status">
          <p className="warmup__readout">
            {certainCalls.length > 0
              ? `You said 95% sure ${certainCalls.length} ${certainCalls.length === 1 ? "time" : "times"} and were right ${certainRight}.`
              : `You got ${totalRight} of ${history.length} right without saying 95% sure once.`}
          </p>
          <p className="warmup__next">Your four answers are saved in your progress, in this browser.</p>
          <div className="comp-row">
            <a className="button" data-variant="primary" href="/fundamentals/">
              Go to Fundamentals
            </a>
            <a className="button" href="/progress/">
              See your progress
            </a>
            <button
              type="button"
              className="button button--quiet"
              onClick={() => {
                setIndex(0);
                setHistory([]);
                setPick(null);
                setConfidence(null);
                setRevealed(false);
              }}
            >
              Try again
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export function SampleProfileLink() {
  return (
    <a
      className="button button--quiet sample-link"
      href="/progress/"
      onClick={() => {
        getClientStore().setActive("sample");
      }}
    >
      Preview the Sample Student Profile
    </a>
  );
}
