// cspell:ignore rulebook
import { useId, useMemo, useState, type ReactNode } from "react";
import { ELIZA_RULES, buildMarkovModel, runEliza, type ElizaReply, type MarkovTransition } from "../../figures/f1-demos";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Button } from "../ui/button";

const SUGGESTIONS = ["I feel worried about my test.", "I am nervous about the concert.", "I am excited about the game.", "I'm not sure why."];
const MARKOV_LENGTH = 12;

export interface F1EraTimelineProps {
  corpusText: string;
  corpusLabel: string;
  rules?: ReactNode;
  counts?: ReactNode;
  learned?: ReactNode;
  children?: ReactNode;
}

export function F1EraTimeline({ corpusText, corpusLabel, rules, counts, learned, children }: F1EraTimelineProps) {
  const panel = "grid min-w-0 gap-4 data-[state=inactive]:hidden";
  const tab = "data-[state=active]:border-primary data-[state=active]:bg-primary-wash data-[state=active]:text-primary";

  return (
    <Tabs defaultValue="rules">
      <TabsList aria-label="Ways to write a reply">
        <TabsTrigger value="rules" className={tab}>Written rules</TabsTrigger>
        <TabsTrigger value="counts" className={tab}>Word pairs</TabsTrigger>
        <TabsTrigger value="learned" className={tab}>Learned patterns</TabsTrigger>
      </TabsList>
      <TabsContent value="rules" forceMount className={panel}>
        {rules}
        <ElizaExhibit />
      </TabsContent>
      <TabsContent value="counts" forceMount className={panel}>
        {counts}
        <MarkovExhibit corpusText={corpusText} corpusLabel={corpusLabel} />
      </TabsContent>
      <TabsContent value="learned" forceMount className={panel}>
        {learned}
        {children}
      </TabsContent>
    </Tabs>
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
          <Button type="submit" disabled={!input.trim()}>Send message</Button>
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
        <Button onClick={draw} disabled={done}>
          {done ? (row.length === 0 ? "No next word" : `Stopped at ${MARKOV_LENGTH} words`) : <>Draw a word after "{currentWord}"</>}
        </Button>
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
