/**
 * WP2.4 Home warm-up ("Rules or Learned?"):
 * 4 cards with the Confidence Dial + one-line calibration readout after card 4.
 * Also supports 1-click Sample Student Profile preview.
 */
import { useEffect, useRef, useState } from "react";
import type { Confidence } from "../../core/contracts/vocab";
import { scoreFactual } from "../../core/scoring";
import { getClientStore } from "../../core/client-store";
import { CheckBar } from "../checks/CheckBar";
import { ConfidenceDial } from "../checks/ConfidenceDial";
import { F1_SORT_EXAMPLES } from "../../figures/f1-demos";

const WARMUP_CARDS = Object.values(F1_SORT_EXAMPLES);

export function HomeWarmup() {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<"rules" | "learned" | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [history, setHistory] = useState<Array<{ confidence: Confidence; correct: boolean }>>([]);
  const focusAfterUpdate = useRef(false);
  const nextFocus = useRef<HTMLElement | null>(null);

  const finished = index >= WARMUP_CARDS.length;
  const card = WARMUP_CARDS[index];

  useEffect(() => {
    if (!focusAfterUpdate.current) return;
    focusAfterUpdate.current = false;
    nextFocus.current?.focus();
  }, [index, revealed]);

  const submitCard = () => {
    if (!card || pick === null || confidence === null || revealed) return;
    const correct = pick === card.category;
    focusAfterUpdate.current = true;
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
    focusAfterUpdate.current = true;
    setIndex((i) => i + 1);
    setPick(null);
    setConfidence(null);
    setRevealed(false);
  };

  const certainCalls = history.filter((h) => h.confidence === 0.95);
  const certainRight = certainCalls.filter((h) => h.correct).length;
  const totalRight = history.filter((h) => h.correct).length;

  return (
    <section className="comp-box" aria-label="Rules or learned warm-up">
      <p className="check-card__kicker mono">
        {!finished ? `Card ${index + 1} of ${WARMUP_CARDS.length}` : "Warm-up complete"}
      </p>

      {!finished && card ? (
        <>
          <p className="check-card__prompt">Rules or learned? {card.label}</p>
          <div className="comp-row" role="group" aria-label="Pick rules or learned">
            <button
              ref={(node) => { if (!revealed) nextFocus.current = node; }}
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
              <button ref={(node) => { nextFocus.current = node; }} type="button" className="button" data-variant="primary" onClick={nextCard}>
                {index + 1 < WARMUP_CARDS.length ? "Next card" : "See readout"}
              </button>
            )}
          </CheckBar>
          {revealed && confidence !== null && (
            <div className="check-reveal" role="status">
              <p>
                <span
                  className="status"
                  data-status={pick === card.category ? "ok" : "bad"}
                >
                  {pick === card.category ? "✓ Right" : "✗ Not quite"}
                </span>{" "}
                {card.why}{" "}
                <span className="mono">({scoreFactual(pick === card.category)} XP)</span>
              </p>
            </div>
          )}
        </>
      ) : (
        <div role="status">
          <p ref={(node) => { nextFocus.current = node; }} className="check-card__prompt" tabIndex={-1}>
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
                focusAfterUpdate.current = true;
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
