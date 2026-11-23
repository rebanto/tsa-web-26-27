/**
 * F1 Interactive Figure: Sort Rules vs. Learned + 3 Playable Eras of AI
 * (1966 ELIZA regex bot, Markov Chain counts, and recorded Transformer slot).
 */
import { useMemo, useState, type ReactNode } from "react";
import { buildMarkovModel, generateMarkov, runEliza, type ElizaReply } from "./f1-demos";
import { NextTokenFan, type NextTokenFanProps } from "./NextTokenFan";

export interface F1SortItem {
  label: string;
  category: "rules" | "learned";
  why: string;
}

export interface F1ErasDemoProps {
  sortItems?: F1SortItem[];
  corpusText?: string;
  corpusLabel?: string;
  /** A recorded model's next-token probabilities for the Transformer era. */
  fan?: Omit<NextTokenFanProps, "children">;
  /** The recording's provenance card, rendered on the server. */
  children?: ReactNode;
}

const DEFAULT_CORPUS =
  "Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, and what is the use of a book, thought Alice, without pictures or conversations?";

const DEFAULT_SORT: F1SortItem[] = [
  {
    label: "Hallway thermostat turning heat on below 68°F",
    category: "rules",
    why: "Follows one hand-written threshold rule.",
  },
  {
    label: "Phone keyboard suggesting your next word",
    category: "learned",
    why: "Learns word patterns from large text examples.",
  },
  {
    label: "1966 ELIZA therapist bot reflecting 'I feel...' sentences",
    category: "rules",
    why: "Matches hand-written regex patterns—zero learning.",
  },
  {
    label: "Spam filter catching unfamiliar scam emails",
    category: "learned",
    why: "Trained on examples labeled spam vs. safe.",
  },
];

export function F1ErasDemo({
  sortItems = DEFAULT_SORT,
  corpusText = DEFAULT_CORPUS,
  corpusLabel = "Alice's Adventures in Wonderland (Lewis Carroll, 1865, Public Domain)",
  fan,
  children,
}: F1ErasDemoProps) {
  // Part 1: Rules vs Learned interactive cards
  const [cardIdx, setCardIdx] = useState(0);
  const [guesses, setGuesses] = useState<Record<number, "rules" | "learned">>({});

  // Part 2: 3-Era switcher
  const [era, setEra] = useState<"eliza" | "markov" | "transformer">("eliza");
  const [elizaInput, setElizaInput] = useState("I feel stressed about my math test");
  const [elizaHistory, setElizaHistory] = useState<Array<{ user: string; bot: ElizaReply }>>(() => [
    { user: "I feel stressed about my math test", bot: runEliza("I feel stressed about my math test") },
  ]);

  const markovModel = useMemo(() => buildMarkovModel(corpusText), [corpusText]);
  const [markovStart, setMarkovStart] = useState("alice");
  const [markovOut, setMarkovOut] = useState(() => generateMarkov(markovModel, "alice", 12));

  const currentCard = sortItems[cardIdx] ?? sortItems[0]!;
  const currentGuess = guesses[cardIdx];

  const handleSortPick = (pick: "rules" | "learned") => {
    setGuesses((prev) => ({ ...prev, [cardIdx]: pick }));
  };

  const submitEliza = () => {
    if (!elizaInput.trim()) return;
    const reply = runEliza(elizaInput);
    setElizaHistory((prev) => [...prev.slice(-3), { user: elizaInput.trim(), bot: reply }]);
    setElizaInput("");
  };

  return (
    <div className="f1-demo">
      <section className="f1-sort">
        <h2 className="f1-title">Rules or learned?</h2>
        <p className="f1-counter">Example {cardIdx + 1} of {sortItems.length}</p>
        <p className="f1-card-prompt">{currentCard.label}</p>
        <div className="choice-group">
          <button
            type="button"
            className="button"
            aria-pressed={currentGuess === "rules"}
            data-result={currentGuess ? currentCard.category === "rules" ? "correct" : currentGuess === "rules" ? "wrong" : undefined : undefined}
            onClick={() => handleSortPick("rules")}
          >
            Hand-written rules
          </button>
          <button
            type="button"
            className="button"
            aria-pressed={currentGuess === "learned"}
            data-result={currentGuess ? currentCard.category === "learned" ? "correct" : currentGuess === "learned" ? "wrong" : undefined : undefined}
            onClick={() => handleSortPick("learned")}
          >
            Learned from examples
          </button>
        </div>
        {currentGuess && (
          <p className="f1-feedback" role="status">
            <span
              className="status"
              data-status={currentGuess === currentCard.category ? "ok" : "bad"}
            >
              {currentGuess === currentCard.category ? "✓ Match" : "✗ Different"}
            </span>{" "}
            {currentCard.why}
          </p>
        )}
        <div className="comp-row f1-navigation">
          <button
            type="button"
            className="button"
            disabled={cardIdx === 0}
            data-variant="quiet"
            onClick={() => setCardIdx((i) => Math.max(0, i - 1))}
          >
            Previous
          </button>
          <button
            type="button"
            className="button"
            disabled={cardIdx >= sortItems.length - 1}
            onClick={() => setCardIdx((i) => Math.min(sortItems.length - 1, i + 1))}
          >
            Next example
          </button>
        </div>
      </section>

      <section className="f1-eras">
        <h2 className="f1-title">Three eras of text generation</h2>
        <div className="f1-tabs" role="tablist" aria-label="AI eras">
          <button
            type="button"
            role="tab"
            className="button"
            aria-selected={era === "eliza"}
            onClick={() => setEra("eliza")}
          >
            <span>1966 ELIZA</span><small>Rules</small>
          </button>
          <button
            type="button"
            role="tab"
            className="button"
            aria-selected={era === "markov"}
            onClick={() => setEra("markov")}
          >
            <span>Markov chain</span><small>Counts</small>
          </button>
          <button
            type="button"
            role="tab"
            className="button"
            aria-selected={era === "transformer"}
            onClick={() => setEra("transformer")}
          >
            <span>Transformer</span><small>Probabilities</small>
          </button>
        </div>

        {era === "eliza" && (
          <div className="era-panel">
            <ul className="eliza-log">
              {elizaHistory.map((turn, idx) => (
                <li key={`${turn.user}-${idx}`} className="eliza-turn">
                  <p className="eliza-line">
                    <strong>You</strong> <span>{turn.user}</span>
                  </p>
                  <p className="eliza-line">
                    <strong>ELIZA</strong>
                    <span>
                      {turn.bot.reply}
                      <span className="mono eliza-rule-tag">
                        {turn.bot.matchedRuleId} · {turn.bot.matchedPattern}
                      </span>
                    </span>
                  </p>
                </li>
              ))}
            </ul>
            <div className="eliza-input-row">
              <label htmlFor="eliza-text" className="visually-hidden">
                Say something to ELIZA
              </label>
              <input
                id="eliza-text"
                type="text"
                value={elizaInput}
                placeholder="Try: I feel tired because of homework"
                onChange={(e) => setElizaInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitEliza();
                }}
              />
              <button
                type="button"
                className="button"
                data-variant="primary"
                onClick={submitEliza}
              >
                Send
              </button>
            </div>
          </div>
        )}

        {era === "markov" && (
          <div className="era-panel">
            <p className="small muted">{corpusLabel}</p>
            <div className="comp-row">
              <label htmlFor="markov-start">
                Start word:{" "}
                <select
                  className="input"
                  id="markov-start"
                  value={markovStart}
                  onChange={(e) => setMarkovStart(e.target.value)}
                >
                  {Object.keys(markovModel.table)
                    .slice(0, 12)
                    .map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                </select>
              </label>
              <button
                type="button"
                className="button"
                data-variant="primary"
                onClick={() => setMarkovOut(generateMarkov(markovModel, markovStart, 12))}
              >
                Generate 12 words
              </button>
            </div>
            <blockquote className="markov-output mono">{markovOut.text}</blockquote>
            {markovOut.steps[0] && (
              <p className="mono markov-trace">
                First step from &quot;{markovOut.steps[0].fromWord}&quot;:{" "}
                {markovOut.steps[0].options
                  .map((o) => `${o.nextWord} (${o.count})`)
                  .join(", ")}
              </p>
            )}
          </div>
        )}

        {era === "transformer" && (
          <div className="era-panel">
            <p>
              Modern Transformers compute next-word probabilities across all earlier words in the
              context window—unlike ELIZA&apos;s fixed regex patterns or a 1-word Markov table.
            </p>
            {fan ? (
              <NextTokenFan {...fan}>{children}</NextTokenFan>
            ) : (
              <p className="muted">No recording is available for this lesson yet.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
