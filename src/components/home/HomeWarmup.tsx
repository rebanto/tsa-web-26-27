/**
 * WP2.4 Home warm-up ("Rules or Learned?"):
 * Four cards, one at a time, with a score after the last card.
 * Answers count toward progress.
 * After a check: ✓ on the right choice, ✗ on a wrong pick, the why, then Next.
 * Also exports the one-click link to the sample student's progress.
 */
import { useEffect, useRef, useState } from "react";
import { factualRevealSummary, type FactualRevealSummary } from "../../core/selectors";
import { getClientStore } from "../../core/client-store";
import { CheckAnswerButton, CheckBar } from "../checks/CheckBar";
import { RulesButton, RulesList } from "../ui/game-rules";
import { warmupRules } from "../../core/warmup-rules";

import { WARMUP_CARDS, WARMUP_CHOICES, WARMUP_QUESTION, type WarmupPick } from "./warmup-cards";

const RULES = warmupRules(WARMUP_CARDS.length);

export function HomeWarmup() {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<WarmupPick | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [reward, setReward] = useState<FactualRevealSummary | null>(null);
  const [totalRight, setTotalRight] = useState(0);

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
    if (!card || pick === null || revealed) return;
    const store = getClientStore();
    const at = Date.now();
    setRevealed(true);
    if (correct) setTotalRight((total) => total + 1);
    store.record({
      type: "check.answered",
      at,
      lessonId: "home-warmup",
      checkId: card.id,
      correct,
    });
    setReward(factualRevealSummary(store.mineEvents(), card.id, at));
  };

  const nextCard = () => {
    focusPrompt.current = true;
    setIndex((i) => i + 1);
    setPick(null);
    setRevealed(false);
  };

  const xpNote = !reward?.first
    ? "You already answered this card."
    : reward.xp
      ? `+${reward.xp} XP`
      : "No XP this time. See why below.";

  return (
    <section id="warm-up" className="comp-box warmup" aria-labelledby="warmup-title">
      <div className="warmup__head">
        <h2 id="warmup-title" className="warmup__title">
          Warm-up
        </h2>
        <span className="warmup__count">
          {finished ? "Done" : `Card ${index + 1} of ${WARMUP_CARDS.length}`}
        </span>
        <RulesButton rules={RULES} />
      </div>
      {index === 0 && !revealed && (
        <div data-ui className="flex flex-col gap-2">
          <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-foreground">How to play</h3>
          <RulesList rules={RULES} />
        </div>
      )}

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
              <CheckAnswerButton
                hint={pick === null ? "Pick an answer first" : undefined}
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
            You got {totalRight} of {WARMUP_CARDS.length} right.
          </p>
          <p className="warmup__next">See how these answers count toward your progress.</p>
          <div className="comp-row">
            <a className="button" data-variant="primary" href="/fundamentals/">
              Go to Fundamentals
            </a>
            <a className="button" href="/profile/">
              See your progress
            </a>
            <button
              type="button"
              className="button button--quiet"
              onClick={() => {
                focusPrompt.current = true;
                setIndex(0);
                setTotalRight(0);
                setPick(null);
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
      href="/profile/?profile=sample"
    >
      See sample progress
    </a>
  );
}
