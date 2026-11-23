/**
 * F1 Interactive Figure: Sort Rules vs. Learned + 3 Playable Eras of AI
 * (1966 ELIZA regex bot, Markov Chain counts, and recorded Transformer slot).
 */
import { useMemo, useState, type ReactNode } from "react";
import { buildMarkovModel, F1_SORT_EXAMPLES, generateMarkov, runEliza, type ElizaReply } from "./f1-demos";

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
  hasRecording?: boolean;
  /** The provenance card and its recorded next-token fan. */
  children?: ReactNode;
}

const DEFAULT_CORPUS =
  "Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, and what is the use of a book, thought Alice, without pictures or conversations?";

const DEFAULT_SORT: F1SortItem[] = [
  F1_SORT_EXAMPLES.thermostat,
  F1_SORT_EXAMPLES.keyboard,
  {
    label: "ELIZA's 1966 DOCTOR script",
    category: "rules",
    why: "Uses written rules to take sentences apart and put replies together.",
  },
  F1_SORT_EXAMPLES.spam,
  F1_SORT_EXAMPLES.calculator,
];

const ACTIVITIES = [
  { id: "eliza", label: "ELIZA" },
  { id: "markov", label: "Markov" },
  { id: "transformer", label: "Transformer" },
  { id: "sort", label: "Sort" },
] as const;

export function F1ErasDemo({
  sortItems = DEFAULT_SORT,
  corpusText = DEFAULT_CORPUS,
  corpusLabel = "Alice's Adventures in Wonderland (Lewis Carroll, 1865, Public Domain)",
  hasRecording,
  children,
}: F1ErasDemoProps) {
  const [cardIdx, setCardIdx] = useState(0);
  const [guesses, setGuesses] = useState<Record<number, "rules" | "learned">>({});

  const [era, setEra] = useState<(typeof ACTIVITIES)[number]["id"]>("eliza");
  const [elizaInput, setElizaInput] = useState("");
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
      <div className="comp-row" role="group" aria-label="Figure activities">
        {ACTIVITIES.map(({ id, label }) => (
          <button key={id} type="button" className="button" aria-pressed={era === id} onClick={() => setEra(id)}>
            {label}
          </button>
        ))}
      </div>

      {era === "eliza" && (
        <div className="era-panel">
          <ul className="eliza-log" aria-label="Conversation with ELIZA" aria-live="polite" aria-relevant="additions">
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
              placeholder="Type a message"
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
          <div role="status">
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
          <p className="markov-trace">{corpusLabel}</p>
        </div>
      )}

      {era === "transformer" && (
        <div className="era-panel">
          {hasRecording ? (
            children
          ) : (
            <p className="mono">No recorded model probabilities are attached to this lesson yet.</p>
          )}
        </div>
      )}
      {era === "sort" && (
        <div>
          <p className="f1-counter">Example {cardIdx + 1} of {sortItems.length}</p>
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
                {currentGuess === currentCard.category ? "✓ Right" : "✗ Not quite"}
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
      )}
    </div>
  );
}
