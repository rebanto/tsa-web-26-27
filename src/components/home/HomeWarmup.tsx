/**
 * WP2.4 Home warm-up ("Rules or Learned?"):
 * 4 cards, one at a time, with the Confidence Dial in the check bar, and a
 * one-line calibration readout after card 4. Answers count toward progress.
 * After a check: ✓ on the right choice, ✗ on a wrong pick, the why, then Next.
 * Also exports the one-click link to the sample student's progress.
 */
import { useEffect, useRef, useState } from "react";
import { CONFIDENCE_LABELS, type Confidence } from "../../core/contracts/vocab";
import { factualRevealSummary, type FactualRevealSummary } from "../../core/selectors";
import { getClientStore } from "../../core/client-store";
import { CheckAnswerButton, CheckBar } from "../checks/CheckBar";
import { ConfidenceDial } from "../checks/ConfidenceDial";

import { WARMUP_CARDS, WARMUP_CHOICES, WARMUP_QUESTION, type WarmupPick } from "./warmup-cards";

export function HomeWarmup() {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<WarmupPick | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [reward, setReward] = useState<FactualRevealSummary | null>(null);
  const [history, setHistory] = useState<Array<{ confidence: Confidence; correct: boolean }>>([]);

  const promptRef = useRef<HTMLParagraphElement>(null);
  const focusPrompt = useRef(false);
  useEffect(() => {
    if (focusPrompt.current) {
      focusPrompt.current = false;
      promptRef.current?.focus();
    }
  }, [index]);

  const nextRef = useRef<HTMLButtonElement>(null);
  // After a check the Check button is gone: keep keyboard focus on the next step.
  useEffect(() => {
    if (revealed) nextRef.current?.focus({ preventScroll: true });
  }, [revealed]);

  const finished = index >= WARMUP_CARDS.length;
  const card = WARMUP_CARDS[index];
  const correct = card !== undefined && pick === card.answer;

  const submitCard = () => {
    if (!card || pick === null || confidence === null || revealed) return;
    const store = getClientStore();
    const at = Date.now();
    setRevealed(true);
    setHistory((prev) => [...prev, { confidence, correct: pick === card.answer }]);
    store.record({
      type: "check.answered",
      at,
      lessonId: "home-warmup",
      checkId: card.id,
      confidence,
      correct: pick === card.answer,
    });
    setReward(factualRevealSummary(store.mineEvents(), card.id, at));
  };

  const nextCard = () => {
    focusPrompt.current = true;
    setIndex((i) => i + 1);
    setPick(null);
    setConfidence(null);
    setRevealed(false);
  };

  const certainCalls = history.filter((h) => h.confidence === 0.95);
  const certainRight = certainCalls.filter((h) => h.correct).length;
  const totalRight = history.filter((h) => h.correct).length;

  const xpNote = !reward?.first
    ? "You already answered this card."
    : reward.xp
      ? `+${reward.xp} XP`
      : "No XP this time — the review explains why.";

  return (
    <section id="warm-up" className="comp-box warmup" aria-labelledby="warmup-title">
      <div className="warmup__head">
        <h2 id="warmup-title" className="warmup__title">
          15-second warm-up
        </h2>
        <span className="warmup__count">
          {finished ? "Done" : `Card ${index + 1} of ${WARMUP_CARDS.length}`}
        </span>
      </div>

      {!finished && card ? (
        <>
          <p className="warmup__ask">{WARMUP_QUESTION}</p>
          <p className="warmup__item" tabIndex={-1} ref={promptRef}>{card.label}</p>
          <div className="choice-group" role="group" aria-label="Pick rules or learned">
            {WARMUP_CHOICES.map((choice) => (
              <button
                key={choice.value}
                type="button"
                className="button"
                aria-pressed={pick === choice.value}
                disabled={revealed}
                data-result={
                  revealed
                    ? correct && choice.value === card.answer
                      ? "correct"
                      : choice.value === pick
                        ? "wrong"
                        : undefined
                    : undefined
                }
                onClick={() => setPick(choice.value)}
              >
                {choice.label}
              </button>
            ))}
          </div>
          {!revealed ? (
            <CheckBar active docked={pick !== null}>
              <ConfidenceDial value={confidence} onChange={setConfidence} />
              <CheckAnswerButton
                hint={pick === null ? "Pick an answer first" : confidence === null ? "Choose how sure you are" : undefined}
                onClick={submitCard}
              />
            </CheckBar>
          ) : null}
          <div role="status" className={revealed ? "check-reveal" : undefined}>
            {revealed && (
              <>
                <p className="check-reveal__result">
                  <span className="status" data-status={correct ? "ok" : "bad"}>
                    <span aria-hidden="true">{correct ? "✓" : "✗"}</span> {correct ? "Right" : "Not quite"}
                  </span>
                  <span>{confidence !== null && `You chose ${CONFIDENCE_LABELS[confidence]}.`}</span>
                  <span className={reward?.xp ? "check-reveal__xp" : undefined}>{xpNote}</span>
                  {reward?.streak && <span>Correct streak: {reward.streak}</span>}
                </p>
                <p>{!correct && <strong>{WARMUP_CHOICES.find((choice) => choice.value === card.answer)?.label}. </strong>}{card.why}</p>
              </>
            )}
          </div>
          {revealed && (
            <div className="warmup__next-row">
              <button type="button" className="button" data-variant="primary" onClick={nextCard} ref={nextRef}>
                {index + 1 < WARMUP_CARDS.length ? "Next card" : "See how you did"}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="warmup__done" role="status">
          <p className="warmup__readout" tabIndex={-1} ref={promptRef}>
            {certainCalls.length > 0
              ? `You said 95% sure ${certainCalls.length} ${certainCalls.length === 1 ? "time" : "times"} and were right ${certainRight}.`
              : `You got ${totalRight} of ${history.length} right without saying 95% sure once.`}
          </p>
          <p className="warmup__next">See how these answers count toward your progress.</p>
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
                focusPrompt.current = true;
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
      href="/progress/?profile=sample"
    >
      See sample progress
    </a>
  );
}
