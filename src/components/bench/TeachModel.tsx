// cspell:words geirhos
/**
 * Teach the Model (/bench/teach/): label reviews, watch a real Naive Bayes
 * model learn from them, test it on new reviews, find the shortcut it took,
 * then fix it with counterexamples or reviews of your own.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { correctCount, LABEL_NAME, quiz, ready, strongestShortcut, train, type Example, type Label } from "../../core/bench/teach";
import { FIX_DECK, QUIZ_DECK, SHORTCUT_WORDS, TEACH_DECK } from "../../core/bench/teach-decks";
import { BENCH_KEYS, ClueChart, JudgedReview, LabelTag, saveScore } from "./parts";

interface Taught extends Example {
  /** "deck" for our made-up cards, "own" for reviews the visitor wrote. */
  from: "deck" | "own";
}

const MAX_OWN = 120;

function LabelButtons({ onLabel, disabled = false, keys = false }: { onLabel: (label: Label) => void; disabled?: boolean; keys?: boolean }) {
  return (
    <div className="bn-labeler" role="group" aria-label="Label this review">
      {(["pos", "neg"] as const).map((label) => (
        <button key={label} type="button" className="bn-labeler__button" data-label={label} disabled={disabled} onClick={() => onLabel(label)}>
          <span aria-hidden="true" className="bn-labeler__mark">{label === "pos" ? "+" : "−"}</span>
          {LABEL_NAME[label]}
          {keys && <kbd aria-hidden="true">{label === "pos" ? "P" : "N"}</kbd>}
        </button>
      ))}
    </div>
  );
}

export function TeachModel({ referencesHref = "/references/" }: { referencesHref?: string }) {
  const [taught, setTaught] = useState<Taught[]>([]);
  const [tests, setTests] = useState<number[]>([]);
  const [testedAt, setTestedAt] = useState<number | null>(null);
  const [own, setOwn] = useState("");
  const [announce, setAnnounce] = useState("");
  const scoreRef = useRef<HTMLHeadingElement>(null);
  const focusScore = useRef(false);

  const model = useMemo(() => train(taught), [taught]);
  const canTest = ready(model);
  // Results always describe the model as it was when last tested.
  const testedModel = useMemo(() => (testedAt !== null ? train(taught.slice(0, testedAt)) : null), [taught, testedAt]);
  const results = useMemo(() => (testedModel && ready(testedModel) ? quiz(testedModel, QUIZ_DECK) : null), [testedModel]);
  const changedSinceTest = testedAt !== null && taught.length !== testedAt;

  const deckDone = taught.filter((t) => t.from === "deck" && t.id.startsWith("t")).length;
  const nextTeach = TEACH_DECK[deckDone];
  const fixDone = taught.filter((t) => t.id.startsWith("f")).length;
  const nextFix = tests.length > 0 ? FIX_DECK[fixDone] : undefined;
  const current = nextTeach ?? nextFix;
  const stage: "teach" | "test" | "fix" = nextTeach ? "teach" : tests.length === 0 ? "test" : "fix";

  const label = useCallback((example: Example, chosen: Label, from: Taught["from"] = "deck") => {
    setTaught((list) => [...list, { ...example, label: chosen, from }]);
    setAnnounce(`Taught as ${LABEL_NAME[chosen]}: ${example.text}`);
  }, []);

  const runTest = useCallback(() => {
    if (!canTest) return;
    const score = correctCount(quiz(model, QUIZ_DECK));
    setTestedAt(taught.length);
    setTests((list) => [...list, score]);
    saveScore(BENCH_KEYS.teach, score, QUIZ_DECK.length);
    setAnnounce(`The model got ${score} of ${QUIZ_DECK.length} new reviews right.`);
    focusScore.current = true;
  }, [canTest, model, taught.length]);

  useEffect(() => {
    if (focusScore.current) {
      focusScore.current = false;
      scoreRef.current?.focus();
    }
  }, [tests.length]);

  // P and N label the current card, unless the visitor is typing.
  useEffect(() => {
    if (!current) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.metaKey || event.ctrlKey || event.altKey || target?.closest("input, textarea, select, [contenteditable]")) return;
      const key = event.key.toLowerCase();
      if (key === "p" || key === "n") {
        event.preventDefault();
        label(current, key === "p" ? "pos" : "neg");
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [current, label]);

  const addOwn = (chosen: Label) => (event?: { preventDefault(): void }) => {
    event?.preventDefault();
    const text = own.trim().slice(0, MAX_OWN);
    if (!text) return;
    label({ id: `own-${taught.length}`, text, label: chosen }, chosen, "own");
    setOwn("");
  };

  const undo = () => {
    const next = taught.slice(0, -1);
    if (testedAt !== null && next.length < testedAt) setTestedAt(null);
    setTaught(next);
    setAnnounce("Removed the last example.");
  };

  const reset = () => {
    setTaught([]);
    setTests([]);
    setTestedAt(null);
    setOwn("");
    setAnnounce("Started over with an untrained model.");
  };

  const score = results ? correctCount(results) : null;
  const ourLabel = new Map([...TEACH_DECK, ...FIX_DECK].map((e) => [e.id, e.label]));
  const flipped = taught.slice(0, testedAt ?? 0).filter((t) => t.from === "deck" && ourLabel.get(t.id) !== t.label).length;
  const shortcut = testedModel ? strongestShortcut(testedModel, SHORTCUT_WORDS) : undefined;

  return (
    <div className="bn-teach">
      <ol className="bn-steps" aria-label="Steps">
        {(["teach", "test", "fix"] as const).map((step, i) => (
          <li key={step} aria-current={stage === step ? "step" : undefined} data-done={(step === "teach" && !nextTeach) || (step === "test" && tests.length > 0) || undefined}>
            <span className="bn-steps__n">{i + 1}</span> {step === "teach" ? "Teach" : step === "test" ? "Test" : "Fix"}
          </li>
        ))}
      </ol>

      <div className="bn-teach__grid">
        <section className="bn-panel bn-panel--examples" aria-labelledby="bn-examples-title">
          <h2 id="bn-examples-title" className="bn-panel__title">Your examples</h2>
          {current ? (
            <div className="bn-card" key={current.id}>
              <p className="bn-card__meta">
                <span>{nextTeach ? `Review ${deckDone + 1} of ${TEACH_DECK.length}` : `Counterexample ${fixDone + 1} of ${FIX_DECK.length}`}</span>
                <span className="bn-tag">Made-up example</span>
              </p>
              <p className="bn-card__text">“{current.text}”</p>
              <p className="bn-card__ask" id="bn-ask">Is this review Positive or Negative?</p>
              <LabelButtons onLabel={(chosen) => label(current, chosen)} keys />
            </div>
          ) : stage === "test" ? (
            <div className="bn-card bn-card--done">
              <p className="bn-card__text">You labeled all {TEACH_DECK.length} reviews. The model learned only from your labels.</p>
            </div>
          ) : null}

          {stage === "fix" && (
            <form className="bn-own" onSubmit={addOwn("pos")}>
              <label htmlFor="bn-own-input" className="bn-own__label">Or write a review of your own</label>
              <input id="bn-own-input" className="input" type="text" maxLength={MAX_OWN} value={own}
                placeholder="The salad was fresh" onChange={(e) => setOwn(e.target.value)} autoComplete="off" />
              <div className="bn-labeler" role="group" aria-label="Add your review as">
                {(["pos", "neg"] as const).map((chosen) => (
                  <button key={chosen} type="button" className="bn-labeler__button" data-label={chosen} disabled={!own.trim()} onClick={() => addOwn(chosen)()}>
                    <span aria-hidden="true" className="bn-labeler__mark">{chosen === "pos" ? "+" : "−"}</span>
                    Add as {LABEL_NAME[chosen]}
                  </button>
                ))}
              </div>
            </form>
          )}

          {taught.length > 0 && (
            <details className="bn-taught">
              <summary>Taught so far: {taught.length} {taught.length === 1 ? "review" : "reviews"}</summary>
              <ol className="bn-taught__list">
                {taught.map((t) => (
                  <li key={t.id}>
                    <LabelTag label={t.label} />
                    <span className="bn-taught__text">{t.text}</span>
                    {t.from === "own" && <span className="bn-tag">Yours</span>}
                  </li>
                ))}
              </ol>
            </details>
          )}
          {taught.length > 0 && (
            <div className="bn-tools">
              <button type="button" className="button" data-variant="quiet" onClick={undo}>Undo last</button>
              <button type="button" className="button" data-variant="quiet" onClick={reset}>Start over</button>
            </div>
          )}
        </section>

        <section className="bn-panel bn-panel--model" aria-labelledby="bn-model-title">
          <h2 id="bn-model-title" className="bn-panel__title">What it learned</h2>
          {canTest ? (
            <ClueChart model={model} caption={`Strongest clues from your ${taught.length} examples. Each one says how many times more likely the model thinks the word is in a review of one label.`}
              highlight={results && score !== null && score < QUIZ_DECK.length ? [...SHORTCUT_WORDS] : []} />
          ) : (
            <p className="bn-empty">
              {taught.length === 0
                ? "Nothing yet. The model starts empty: no rules, no word lists. Label a review to teach it."
                : `Label at least one ${model.docs.pos === 0 ? "Positive" : "Negative"} review too. It needs an example of each.`}
            </p>
          )}

          <div className="bn-test">
            <button type="button" className="button bn-test__go" data-variant={stage === "teach" ? undefined : "primary"} disabled={!canTest || (testedAt !== null && !changedSinceTest)} onClick={runTest}>
              {tests.length === 0 ? `Test it on ${QUIZ_DECK.length} new reviews` : "Test again"}
            </button>
            {!canTest && <p className="bn-test__note">Testing opens once it has seen both labels.</p>}
            {testedAt !== null && !changedSinceTest && stage === "fix" && <p className="bn-test__note">Add an example, then test again.</p>}
          </div>
        </section>
      </div>

      {results && score !== null && testedModel && (
        <section className="bn-results" aria-labelledby="bn-score">
          <h2 id="bn-score" className="bn-results__score" tabIndex={-1} ref={scoreRef}>
            <strong>{score}</strong><span> of {QUIZ_DECK.length}</span>
            <span className="bn-results__label"> new reviews right</span>
          </h2>
          {tests.length > 1 && (
            <p className="bn-results__history">Your tests: {tests.map((t, i) => <span key={i}>{i > 0 && <span aria-hidden="true"> → </span>}{i > 0 && <span className="visually-hidden">, then </span>}{t}</span>)}</p>
          )}
          {changedSinceTest && <p className="bn-results__stale">These results are from before your last {taught.length - testedAt!} {taught.length - testedAt! === 1 ? "change" : "changes"}. Test again to update.</p>}

          {shortcut && score < QUIZ_DECK.length && (
            <div className="bn-why">
              <h3>Why it got these wrong</h3>
              <p>
                One of its strongest clues is <strong className="mono">{shortcut.word}</strong>, a food, not an opinion. In your examples
                it appeared in {shortcut.pos} Positive and {shortcut.neg} Negative {shortcut.pos + shortcut.neg === 1 ? "review" : "reviews"}, so the model
                treats it as {Math.abs(shortcut.weight) < 1e-9 ? "neutral" : `${LABEL_NAME[shortcut.weight > 0 ? "pos" : "neg"]} evidence`}.{" "}
                {flipped === 0
                  ? "Your labels were fine. The pattern was in which reviews you were given."
                  : `You labeled ${flipped} ${flipped === 1 ? "review" : "reviews"} differently from us, and it learned from those too, but the food pattern was already in the reviews you were given.`}
              </p>
              <p>
                A rule that works on the examples you trained on but fails on new ones is what researchers call a <a href={`${referencesHref}#geirhos-2020-shortcut`}>shortcut</a>.
                {stage === "fix" && nextFix ? " Label the counterexamples in Your examples, or write your own, then test again." : ""}
              </p>
            </div>
          )}
          {score === QUIZ_DECK.length && tests.length > 1 && (
            <div className="bn-why">
              <h3>Fixed</h3>
              <p>Same model, same code. You changed only its examples. Now that each food appears in both Positive and Negative reviews, the opinion words decide.</p>
            </div>
          )}
          <ol className="bn-judged-list">
            {results.map((r) => <JudgedReview key={r.example.id} result={r} />)}
          </ol>
        </section>
      )}
      <p className="visually-hidden" aria-live="polite">{announce}</p>
    </div>
  );
}
