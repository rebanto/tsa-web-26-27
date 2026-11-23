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
    label: "Keyboard predictor trained on sample sentences",
    category: "learned",
    why: "Uses patterns learned from sample sentences.",
  },
  {
    label: "ELIZA's 1966 DOCTOR script",
    category: "rules",
    why: "Uses written rules to take sentences apart and put replies together.",
  },
  {
    label: "Spam filter trained on labeled emails",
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
      <div className="comp-box">
        <p className="comp-box__lead">
          <strong>Part 1 · Rules or learned?</strong> ({cardIdx + 1} of {sortItems.length})
        </p>
        <p className="f1-card-prompt">{currentCard.label}</p>
        <div className="comp-row">
          <button
            type="button"
            className="button"
            aria-pressed={currentGuess === "rules"}
            onClick={() => handleSortPick("rules")}
          >
            Hand-written rules
          </button>
          <button
            type="button"
            className="button"
            aria-pressed={currentGuess === "learned"}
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
        <div className="comp-row">
          <button
            type="button"
            className="button"
            disabled={cardIdx === 0}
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
      </div>

      <div className="comp-box">
        <p className="comp-box__lead">
          <strong>Part 2 · Three eras of text generation</strong>
        </p>
        <div className="comp-row" role="tablist" aria-label="AI eras">
          <button
            type="button"
            role="tab"
            className="button"
            aria-selected={era === "eliza"}
            onClick={() => setEra("eliza")}
          >
            1. 1966 ELIZA (rules)
          </button>
          <button
            type="button"
            role="tab"
            className="button"
            aria-selected={era === "markov"}
            onClick={() => setEra("markov")}
          >
            2. Markov chain (counts)
          </button>
          <button
            type="button"
            role="tab"
            className="button"
            aria-selected={era === "transformer"}
            onClick={() => setEra("transformer")}
          >
            3. Transformer (probabilities)
          </button>
        </div>

        {era === "eliza" && (
            <div className="era-panel">
            <ul className="eliza-log">
              {elizaHistory.map((turn, idx) => (
                <li key={`${turn.user}-${idx}`} className="eliza-turn">
                  <p>
                    <strong>You:</strong> {turn.user}
                  </p>
                  <p>
                    <strong>ELIZA:</strong> {turn.bot.reply}{" "}
                    <span className="mono eliza-rule-tag">
                      (rule: {turn.bot.matchedRuleId} — {turn.bot.matchedPattern})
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
                disabled={!elizaInput.trim()}
                onClick={submitEliza}
              >
                Send
              </button>
            </div>
          </div>
        )}

        {era === "markov" && (
          <div className="era-panel">
            <p className="mono">{corpusLabel}</p>
            <div className="comp-row">
              <label htmlFor="markov-start">
                Start word:{" "}
                <select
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
                Generate up to 12 words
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
              This recording shows a Transformer using earlier tokens in the text to predict what
              comes next. A token can be a word, part of a word or punctuation.
            </p>
            {fan ? (
              <NextTokenFan {...fan}>{children}</NextTokenFan>
            ) : (
              <p className="mono">No recorded model probabilities are attached to this lesson yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
