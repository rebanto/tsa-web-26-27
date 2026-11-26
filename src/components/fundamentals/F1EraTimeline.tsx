// cspell:ignore rulebook
/**
 * F1 lesson experience: three ways a computer has produced a reply, laid out
 * as a timeline you move along. Each stop pairs a working exhibit with its
 * placard (the lesson prose, rendered on the server and passed in as slots).
 *
 *  1. Written rules: our ELIZA-style script. The whole rulebook sits beside the
 *     chat, checked top to bottom; the first rule that matches lights up.
 *  2. Counted pairs: a bigram Markov chain over the Alice paragraph, one
 *     weighted draw at a time, with the row of counts it drew from.
 *  3. Learned patterns: the recorded Qwen next-token fan (children).
 *
 * Every reply and count comes from src/figures/f1-demos.ts.
 */
import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { ELIZA_RULES, buildMarkovModel, runEliza, type ElizaReply, type MarkovTransition } from "../../figures/f1-demos";

const ERAS = [
  { id: "rules", kicker: "1966", name: "Written rules", short: "Rules" },
  { id: "counts", kicker: "Counting", name: "Counted word pairs", short: "Counts" },
  { id: "learned", kicker: "Training", name: "Learned patterns", short: "Learned" },
] as const;

const SUGGESTIONS = ["I feel worried about my test.", "I am nervous about the concert.", "I am excited about the game.", "I'm not sure why."];

const MARKOV_LENGTH = 12;

export interface F1EraTimelineProps {
  corpusText: string;
  corpusLabel: string;
  /** Placard prose for each stop (server-rendered HTML). */
  rules?: ReactNode;
  counts?: ReactNode;
  learned?: ReactNode;
  /** The prediction question, shown at the first stop. */
  predict?: ReactNode;
  /** The recorded next-token fan with its provenance card. */
  children?: ReactNode;
}

export function F1EraTimeline({ corpusText, corpusLabel, rules, counts, learned, predict, children }: F1EraTimelineProps) {
  const id = useId();
  const [era, setEra] = useState(0);
  const current = ERAS[era]!;

  const root = useRef<HTMLDivElement>(null);
  const go = (next: number, scroll = false) => {
    setEra(Math.max(0, Math.min(ERAS.length - 1, next)));
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (scroll && top < 0) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      root.current?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
    }
  };

  const step = (className: string) => (
    <div className={className}>
      {era > 0 && (
        <button type="button" className="button" onClick={() => go(era - 1, true)}>
          <span aria-hidden="true">←</span> {ERAS[era - 1]!.short}
        </button>
      )}
      {era < ERAS.length - 1 ? (
        <button type="button" className="button" data-variant="primary" onClick={() => go(era + 1, true)}>
          Next: {ERAS[era + 1]!.name} <span aria-hidden="true">→</span>
        </button>
      ) : (
        <a className="button" data-variant="primary" href="#f1-swap">Next: Swap the examples <span aria-hidden="true">↓</span></a>
      )}
    </div>
  );

  return (
    <div className="eras" data-era={current.id} ref={root}>
      <nav className="eras__rail" aria-label="Timeline">
        <ol className="eras__stops">
          {ERAS.map((e, i) => (
            <li key={e.id} data-state={i === era ? "current" : i < era ? "past" : "ahead"}>
              <button type="button" className="eras__stop" aria-pressed={i === era} aria-controls={`${id}-panel`} onClick={() => go(i)}>
                <span className="eras__kicker">{e.kicker}</span>
                <span className="eras__name">{e.name}</span>
              </button>
            </li>
          ))}
        </ol>
        <label className="visually-hidden" htmlFor={`${id}-scrub`}>Move along the timeline</label>
        <input
          id={`${id}-scrub`}
          className="eras__scrub"
          type="range"
          min={0}
          max={ERAS.length - 1}
          step={1}
          value={era}
          aria-valuetext={`${current.kicker}: ${current.name}`}
          onChange={(event) => go(Number(event.target.value))}
        />
      </nav>

      <div className="eras__panel" id={`${id}-panel`}>
        {/* Desktop: the placard and the step buttons stay together in one sticky column,
            so the sticky placard never slides over the buttons. Phones show the step
            after the exhibit instead; only one copy is displayed at a time. */}
        <div className="eras__side">
        <aside className="eras__placard" aria-label={`About ${current.name.toLowerCase()}`}>
          <p className="eras__placard-kicker">{current.kicker}</p>
          <h2 className="eras__placard-title">{current.name}</h2>
          <div className="eras__placard-body" hidden={era !== 0}>{rules}</div>
          <div className="eras__placard-body" hidden={era !== 1}>{counts}</div>
          <div className="eras__placard-body" hidden={era !== 2}>{learned}</div>
        </aside>
        {step("eras__step eras__step--side")}
        </div>
        <div className="eras__exhibit" hidden={era !== 0}>
          {predict}
          <ElizaExhibit />
        </div>
        <div className="eras__exhibit" hidden={era !== 1}>
          <MarkovExhibit corpusText={corpusText} corpusLabel={corpusLabel} />
        </div>
        <div className="eras__exhibit" hidden={era !== 2}>
          {children ?? <p className="mono">No recorded model probabilities are attached to this lesson yet.</p>}
        </div>
        {step("eras__step eras__step--end")}
      </div>
    </div>
  );
}

/* ---------- Stop 1: ELIZA and its rulebook ---------- */

function ElizaExhibit() {
  const id = useId();
  const [input, setInput] = useState("");
  const [log, setLog] = useState<Array<{ user: string; bot: ElizaReply }>>(() => [
    { user: "I feel stressed about my math test", bot: runEliza("I feel stressed about my math test") },
  ]);
  const last = log.at(-1)!;
  const matched = ELIZA_RULES.findIndex((rule) => rule.id === last.bot.matchedRuleId);

  const send = (text: string) => {
    const message = text.trim();
    if (!message) return;
    setLog((prev) => [...prev.slice(-3), { user: message, bot: runEliza(message) }]);
    setInput("");
  };

  return (
    <div className="eliza">
      <div className="eliza__terminal">
        <p className="eliza__title" aria-hidden="true">DOCTOR script · our ELIZA-style demo</p>
        <ol className="eliza__log" aria-label="Conversation with our ELIZA demo" aria-live="polite" aria-relevant="additions">
          {log.map((turn, i) => (
            <li key={`${i}-${turn.user}`}>
              <p className="eliza__you"><span className="visually-hidden">You: </span>{turn.user}</p>
              <p className="eliza__bot">
                <span className="visually-hidden">ELIZA: </span>{turn.bot.reply}
                <span className="eliza__tag">rule: {turn.bot.matchedRuleId}</span>
              </p>
            </li>
          ))}
        </ol>
        <form className="eliza__form" onSubmit={(event) => { event.preventDefault(); send(input); }}>
          <label className="visually-hidden" htmlFor={`${id}-say`}>Say something to ELIZA</label>
          <input id={`${id}-say`} type="text" value={input} autoComplete="off" placeholder="Type a message" onChange={(event) => setInput(event.target.value)} />
          <button type="submit" className="button" data-variant="primary" disabled={!input.trim()}>Send</button>
        </form>
        <div className="eliza__chips" role="group" aria-label="Try one of these">
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" className="eliza__chip" onClick={() => send(s)}>{s}</button>
          ))}
        </div>
      </div>

      <section className="rulebook" aria-labelledby={`${id}-rules`}>
        <h3 id={`${id}-rules`}>The whole rulebook</h3>
        <p className="rulebook__note">Checked from the top. The first pattern that matches writes the reply.</p>
        <ol className="rulebook__list">
          {ELIZA_RULES.map((rule, i) => (
            <li key={rule.id} data-state={i < matched ? "skipped" : i === matched ? "matched" : "unused"}>
              <span className="rulebook__id mono">{rule.id}</span>
              <code className="rulebook__pattern">{rule.patternSource}</code>
              <span className="rulebook__arrow" aria-hidden="true">→</span>
              <span className="rulebook__template">{rule.template}</span>
              {i === matched && <span className="visually-hidden"> (matched your last message)</span>}
              {i < matched && <span className="visually-hidden"> (checked, no match)</span>}
            </li>
          ))}
        </ol>
        <p className="rulebook__why" role="status">
          <strong>Last match:</strong> {last.bot.note}
        </p>
      </section>
    </div>
  );
}

/* ---------- Stop 2: counting word pairs ---------- */

function MarkovExhibit({ corpusText, corpusLabel }: { corpusText: string; corpusLabel: string }) {
  const id = useId();
  const model = useMemo(() => buildMarkovModel(corpusText), [corpusText]);
  const starts = useMemo(() => {
    const words = Object.keys(model.table).slice(0, 12);
    return words.includes("her") ? words : ["her", ...words.slice(0, 11)];
  }, [model]);
  const [chain, setChain] = useState<string[]>(["her"]);
  const [drawn, setDrawn] = useState<string | null>(null);
  const currentWord = chain.at(-1)!;
  const row: MarkovTransition[] = model.table[currentWord] ?? [];
  const total = row.reduce((sum, o) => sum + o.count, 0);
  const max = row.reduce((m, o) => Math.max(m, o.count), 0);
  const done = row.length === 0 || chain.length >= MARKOV_LENGTH;
  const previousWord = chain.length > 1 ? chain.at(-2)! : null;
  const previousRow = previousWord ? model.table[previousWord] ?? [] : [];

  const draw = () => {
    if (done) return;
    let r = Math.random() * total;
    let chosen = row[0]!.nextWord;
    for (const option of row) {
      r -= option.count;
      if (r <= 0) { chosen = option.nextWord; break; }
    }
    setDrawn(chosen);
    setChain((c) => [...c, chosen]);
  };

  const restart = (word: string) => {
    setChain([word]);
    setDrawn(null);
  };

  // Show the row we just drew from (so the highlighted pick makes sense), or the current row before the first draw.
  const shownFrom = drawn && previousWord ? previousWord : currentWord;
  const shownRow = drawn && previousWord ? previousRow : row;
  const shownTotal = shownRow.reduce((sum, o) => sum + o.count, 0);
  const shownMax = shownRow.reduce((m, o) => Math.max(m, o.count), 0) || max;

  return (
    <div className="markov">
      <div className="markov__controls">
        <label htmlFor={`${id}-start`}>Start word</label>
        <select id={`${id}-start`} value={chain[0]} onChange={(event) => restart(event.target.value)}>
          {starts.map((w) => <option key={w} value={w}>{w}</option>)}
        </select>
        <button type="button" className="button" onClick={() => restart(chain[0]!)} disabled={chain.length === 1}>Start over</button>
      </div>

      <ol className="markov__chain" aria-label="Words written so far">
        {chain.map((word, i) => (
          <li key={i} data-new={i === chain.length - 1 && drawn !== null ? "" : undefined}>{word}</li>
        ))}
        {!done && <li className="markov__next" aria-hidden="true">?</li>}
      </ol>

      <section className="markov__row" aria-labelledby={`${id}-row`}>
        <h3 id={`${id}-row`}>
          After "<span className="mono">{shownFrom}</span>" the paragraph has
        </h3>
        {shownRow.length === 0 ? (
          <p>No word ever follows "{shownFrom}" in this paragraph, so the chain stops here.</p>
        ) : (
          <ul className="markov__counts">
            {shownRow.map((option) => {
              const picked = drawn !== null && previousWord !== null && option.nextWord === drawn;
              return (
                <li key={option.nextWord} data-picked={picked || undefined}>
                  <span className="markov__word mono">{option.nextWord}</span>
                  <span className="markov__bar" aria-hidden="true"><span style={{ width: `${(option.count / shownMax) * 100}%` }} /></span>
                  <span className="markov__count mono">
                    {option.count} of {shownTotal}
                    {picked && <strong className="markov__pick"> · drawn</strong>}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="markov__actions">
        <button type="button" className="button" data-variant="primary" onClick={draw} disabled={done}>
          {done ? (row.length === 0 ? "No next word" : `Stopped at ${MARKOV_LENGTH} words`) : <>Draw a word after "{currentWord}"</>}
        </button>
        <p className="markov__hint">A word that appears twice as often is twice as likely to be drawn.</p>
      </div>

      <details className="disclosure markov__corpus">
        <summary>The paragraph it counts</summary>
        <p>{corpusText}</p>
        <p className="markov__label">{corpusLabel}</p>
      </details>
    </div>
  );
}
