/**
 * Home's first screen: a 20-second Teach the Model. Label four made-up
 * reviews, the real model trains after each tap, then it judges one review it
 * has never seen. The full experiment is at /bench/teach/.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { classify, LABEL_NAME, odds, ready, train, type Example, type Label } from "../../core/bench/teach";
import { QUIZ_DECK, SHORTCUT_WORDS, TEACH_DECK } from "../../core/bench/teach-decks";
import { ClueChart, LabelTag } from "./parts";

const CARDS = TEACH_DECK.slice(0, 4);
/** "Loved the salad." */
const PROBE = QUIZ_DECK.find((e) => e.id === "q5")!;

export function BenchHero() {
  const [taught, setTaught] = useState<Example[]>([]);
  const [judged, setJudged] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const model = useMemo(() => train(taught), [taught]);
  const current = CARDS[taught.length];
  const verdict = judged && ready(model) ? classify(model, PROBE.text) : null;

  useEffect(() => {
    if (judged) resultRef.current?.focus();
  }, [judged]);

  const label = (chosen: Label) => {
    if (!current) return;
    setTaught((list) => [...list, { ...current, label: chosen }]);
  };
  const reset = () => {
    setTaught([]);
    setJudged(false);
  };

  const deciding = verdict?.evidence.filter((e) => e.counted).sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))[0];
  const unseen = verdict?.evidence.filter((e) => e.reason === "unseen").map((e) => e.word) ?? [];
  const right = verdict?.label === PROBE.label;
  const isShortcut = deciding ? (SHORTCUT_WORDS as readonly string[]).includes(deciding.word) : false;

  return (
    <section className="bn-hero-card" aria-labelledby="bn-hero-title">
      <div className="bn-hero-card__head">
        <h2 id="bn-hero-title">Teach the model</h2>
        <span className="bn-hero-card__step" aria-live="polite">
          {judged ? "Done" : current ? `${taught.length + 1} of ${CARDS.length}` : "Ready"}
        </span>
      </div>

      {current && (
        <div className="bn-hero-card__label">
          <p className="bn-hero-card__ask">Is this review Positive or Negative? <span className="bn-tag">Made-up example</span></p>
          <p className="bn-card__text" key={current.id}>“{current.text}”</p>
          <div className="bn-labeler" role="group" aria-label="Label this review">
            {(["pos", "neg"] as const).map((l) => (
              <button key={l} type="button" className="bn-labeler__button" data-label={l} onClick={() => label(l)}>
                <span aria-hidden="true" className="bn-labeler__mark">{l === "pos" ? "+" : "−"}</span>{LABEL_NAME[l]}
              </button>
            ))}
          </div>
        </div>
      )}

      {!current && !judged && (
        <div className="bn-hero-card__label">
          <p className="bn-hero-card__ask">It learned from your {CARDS.length} labels. Now a review it has never seen:</p>
          <p className="bn-card__text">“{PROBE.text}”</p>
          <button type="button" className="button bn-big" data-variant="primary" disabled={!ready(model)} onClick={() => setJudged(true)}>
            Ask the model
          </button>
          {!ready(model) && <p className="bn-test__note">It needs a Positive and a Negative example. <button type="button" className="bn-text-button" onClick={reset}>Start over</button></p>}
        </div>
      )}

      {verdict && (
        <div className="bn-hero-card__result" tabIndex={-1} ref={resultRef}>
          <p className="bn-hero-card__verdict" data-correct={right}>
            <span aria-hidden="true">{right ? "✓" : "✗"}</span>{" "}
            It said {verdict.label ? <LabelTag label={verdict.label} /> : "it can't decide"}. A person would say {LABEL_NAME[PROBE.label]}.
          </p>
          {deciding && (
            <p className="bn-hero-card__why">
              Its deciding clue was <strong className="mono">{deciding.word}</strong>, which it now rates {odds(deciding.weight)} more likely in a{" "}
              {deciding.weight > 0 ? "Positive" : "Negative"} review.
              {isShortcut && " That's a food, not an opinion."}
              {unseen.length > 0 && <> It had never seen <span className="mono">{unseen.join(", ")}</span>, so it skipped {unseen.length === 1 ? "it" : "them"}.</>}
            </p>
          )}
          <ClueChart model={model} limit={4} caption="What it learned from your four labels" highlight={[...SHORTCUT_WORDS]} />
          <div className="bn-hero-card__next">
            <a className="button" data-variant="primary" href="/bench/teach/">Fix it on the Bench</a>
            <button type="button" className="button" data-variant="quiet" onClick={reset}>Again</button>
          </div>
        </div>
      )}

      {!verdict && taught.length > 0 && ready(model) && (
        <ClueChart model={model} limit={3} caption="What it has learned so far" />
      )}
    </section>
  );
}
