/**
 * WP2.4 Home 15-second warm-up ("Rules or Learned?"):
 * 4 cards with the Confidence Dial + one-line calibration readout after card 4.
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
    <section className="comp-box" aria-label="15-second warm-up">
      <p className="check-card__kicker mono">
        15-second warm-up · {!finished ? `Card ${index + 1} of ${WARMUP_CARDS.length}` : "Complete"}
      </p>

      {!finished && card ? (
        <>
          <p className="check-card__prompt">Rules or learned? {card.label}</p>
          <div className="comp-row" role="group" aria-label="Pick rules or learned">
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
                Check
              </button>
            ) : (
              <button type="button" className="button" data-variant="primary" onClick={nextCard}>
                {index + 1 < WARMUP_CARDS.length ? "Next card" : "See readout"}
              </button>
            )}
          </CheckBar>
          {revealed && confidence !== null && (
            <div className="check-reveal" role="status">
              <p>
                <span
                  className="status"
                  data-status={pick === card.answer ? "ok" : "bad"}
                >
                  {pick === card.answer ? "✓ Right" : "✗ Not quite"}
                </span>{" "}
                {card.why}{" "}
                <span className="mono">({scoreFactual(confidence, pick === card.answer)} XP)</span>
              </p>
            </div>
          )}
        </>
      ) : (
        <div role="status">
          <p className="check-card__prompt">
            {certainCalls.length > 0
              ? `You said Certain ${certainCalls.length} ${certainCalls.length === 1 ? "time" : "times"} and were right ${certainRight}.`
              : `You got ${totalRight} of ${history.length} right without calling Certain once.`}
          </p>
          <div className="comp-row">
            <a className="button" data-variant="primary" href="/fundamentals/">
              Explore Fundamentals
            </a>
            <a className="button" href="/progress/">
              Open Progress
            </a>
            <button
              type="button"
              className="button"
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
      className="button"
      href="/progress/"
      onClick={() => {
        getClientStore().setActive("sample");
      }}
    >
      Preview Sample Student Profile
    </a>
  );
}
