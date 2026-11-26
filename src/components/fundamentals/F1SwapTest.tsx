/**
 * F1 "Swap the examples": the test behind rules vs. learned, run on the lesson's two
 * real in-browser machines. The learner changes one thing at a time (a rule or the
 * paragraph) and sees which machine's behavior moves:
 *
 *  - Edit one of ELIZA's rules: only the reply that rule matches changes.
 *  - Swap the paragraph the Markov chain counts: every row of counts changes,
 *    and ELIZA's replies don't, because it never reads the paragraph.
 *
 * Then a three-item warm-up sort applies the same test to tools that aren't in the
 * lesson's check. Nothing here is scored or saved.
 */
import { useId, useMemo, useRef, useState } from "react";
import {
  ELIZA_RULES,
  F1_SWAP_MESSAGES,
  F1_SWAP_PARAGRAPHS,
  F1_SWAP_START_WORDS,
  F1_WARMUP,
  buildMarkovModel,
  runElizaWith,
  type MarkovTransition,
} from "../../figures/f1-demos";

const BASE_PARAGRAPH = F1_SWAP_PARAGRAPHS[0].text;
const baseReplies = F1_SWAP_MESSAGES.map((m) => runElizaWith(ELIZA_RULES, m).reply);
const rowText = (row: readonly MarkovTransition[] | undefined) =>
  row && row.length > 0 ? row.map((o) => `${o.nextWord} ${o.count}`).join(", ") : "";

type Paragraph = (typeof F1_SWAP_PARAGRAPHS)[number]["id"] | "own";

export function F1SwapTest() {
  const id = useId();
  // One change to ELIZA: rewrite the reply of one rule.
  const [ruleId, setRuleId] = useState("i-am");
  const [templates, setTemplates] = useState<Record<string, string>>({});
  const rules = useMemo(() => ELIZA_RULES.map((r) => (templates[r.id] === undefined ? r : { ...r, template: templates[r.id]! })), [templates]);
  const replies = F1_SWAP_MESSAGES.map((m) => runElizaWith(rules, m));
  const repliesChanged = replies.filter((r, i) => r.reply !== baseReplies[i]).length;
  const rulesEdited = Object.entries(templates).some(([rid, t]) => t !== ELIZA_RULES.find((r) => r.id === rid)?.template);

  // One change to the Markov chain: swap the paragraph it counts.
  const [paragraph, setParagraph] = useState<Paragraph>("alice-1");
  const [own, setOwn] = useState<string>(BASE_PARAGRAPH);
  const text = paragraph === "own" ? own : F1_SWAP_PARAGRAPHS.find((p) => p.id === paragraph)!.text;
  const base = useMemo(() => buildMarkovModel(BASE_PARAGRAPH), []);
  const model = useMemo(() => buildMarkovModel(text), [text]);
  const rows = F1_SWAP_START_WORDS.map((word) => ({ word, now: rowText(model.table[word]), before: rowText(base.table[word]) }));
  const rowsChanged = rows.filter((r) => r.now !== r.before).length;
  const swapped = text !== BASE_PARAGRAPH;

  const rule = ELIZA_RULES.find((r) => r.id === ruleId)!;
  const template = templates[ruleId] ?? rule.template;

  return (
    <div className="swap">
      <div className="swap__machines">
        <section className="swap__machine" aria-labelledby={`${id}-eliza`}>
          <h3 id={`${id}-eliza`}>ELIZA · written rules</h3>
          <fieldset className="swap__change">
            <legend>Change one rule</legend>
            <div className="swap__field">
              <label htmlFor={`${id}-rule`}>Rule</label>
              <select id={`${id}-rule`} value={ruleId} onChange={(event) => setRuleId(event.target.value)}>
                {ELIZA_RULES.map((r) => <option key={r.id} value={r.id}>{r.id}: {r.patternSource}</option>)}
              </select>
            </div>
            <div className="swap__field">
              <label htmlFor={`${id}-template`}>Its reply</label>
              <input
                id={`${id}-template`}
                type="text"
                value={template}
                autoComplete="off"
                spellCheck={false}
                aria-describedby={`${id}-template-hint`}
                onChange={(event) => setTemplates((t) => ({ ...t, [ruleId]: event.target.value }))}
              />
              <p className="swap__hint" id={`${id}-template-hint`}>
                {rule.pattern.source.includes("(") ? <><code>$1</code> is filled with the words the pattern captures.</> : "This rule captures no words."}
              </p>
            </div>
            <button type="button" className="button" onClick={() => setTemplates({})} disabled={!rulesEdited}>Put the rules back</button>
          </fieldset>
          <ol className="swap__outputs" aria-label="ELIZA's replies to the same three messages">
            {F1_SWAP_MESSAGES.map((message, i) => {
              const changed = replies[i]!.reply !== baseReplies[i];
              return (
                <li key={message} data-changed={changed || undefined}>
                  <p className="swap__in"><span className="visually-hidden">Message: </span>{message}</p>
                  <p className="swap__out">
                    <span className="visually-hidden">Reply: </span>{replies[i]!.reply}
                    <span className="swap__tag mono">rule: {replies[i]!.matchedRuleId}</span>
                    {changed && <span className="swap__changed">changed</span>}
                  </p>
                </li>
              );
            })}
          </ol>
          <p className="swap__tally" role="status">
            <strong>{repliesChanged} of {F1_SWAP_MESSAGES.length}</strong> replies changed.
            {swapped && " Swapping the paragraph changed none of them: ELIZA never reads it."}
            {!swapped && rulesEdited && repliesChanged < F1_SWAP_MESSAGES.length && " Only a message the edited rule matches can change."}
          </p>
        </section>

        <section className="swap__machine" aria-labelledby={`${id}-markov`}>
          <h3 id={`${id}-markov`}>Markov chain · counted examples</h3>
          <fieldset className="swap__change">
            <legend>Change its examples</legend>
            <div className="swap__presets" role="group" aria-label="Paragraph it counts">
              {F1_SWAP_PARAGRAPHS.map((p) => (
                <button key={p.id} type="button" className="swap__preset" aria-pressed={paragraph === p.id} onClick={() => setParagraph(p.id)}>{p.label}</button>
              ))}
              <button type="button" className="swap__preset" aria-pressed={paragraph === "own"} onClick={() => setParagraph("own")}>Write your own</button>
            </div>
            {paragraph === "own" ? (
              <div className="swap__field">
                <label htmlFor={`${id}-own`}>Your paragraph</label>
                <textarea id={`${id}-own`} rows={4} value={own} onChange={(event) => setOwn(event.target.value)} />
              </div>
            ) : (
              <p className="swap__quote">{text}</p>
            )}
            {paragraph !== "own" && <p className="swap__hint">From Lewis Carroll, <cite>Alice&apos;s Adventures in Wonderland</cite> (1865), chapter I. Public domain.</p>}
          </fieldset>
          <ol className="swap__outputs" aria-label="What the chain can write next after the same three words">
            {rows.map((row) => {
              const changed = row.now !== row.before;
              return (
                <li key={row.word} data-changed={changed || undefined}>
                  <p className="swap__in">After <span className="mono">&ldquo;{row.word}&rdquo;</span></p>
                  <p className="swap__out mono">
                    {row.now || <span className="swap__none">no next word counted</span>}
                    {changed && <span className="swap__changed">changed</span>}
                  </p>
                  {changed && row.before && <p className="swap__before">Paragraph 1 had: <span className="mono">{row.before}</span></p>}
                </li>
              );
            })}
          </ol>
          <p className="swap__tally" role="status">
            <strong>{rowsChanged} of {rows.length}</strong> rows changed.
            {rulesEdited && " Editing ELIZA's rule changed none of them: the chain has no reply rules, only counts."}
          </p>
        </section>
      </div>

      <p className="swap__so">
        <strong>What changed?</strong> The Markov chain rebuilds its counts from the new examples. This ELIZA demo uses the same reply rules until you edit them.
      </p>
    </div>
  );
}

/** Three tools that aren't in the lesson's check, sorted with the swap test. */
export function F1WarmupSort() {
  const id = useId();
  const [picks, setPicks] = useState<Record<string, "rules" | "learned">>({});
  const firstBinRef = useRef<HTMLButtonElement>(null);
  const done = F1_WARMUP.filter((item) => picks[item.id]).length;
  return (
    <div className="warmup">
      <ol className="warmup__items">
        {F1_WARMUP.map((item, i) => {
          const pick = picks[item.id];
          const right = pick === item.category;
          return (
            <li key={item.id} className="warmup__item" data-state={pick ? (right ? "right" : "wrong") : undefined}>
              <fieldset className="warmup__set">
                <legend className="warmup__label" id={`${id}-${i}`}>{item.label}</legend>
                <div className="warmup__bins">
                  {(["rules", "learned"] as const).map((bin) => (
                    <button key={bin} type="button" className="warmup__bin" ref={i === 0 && bin === "rules" ? firstBinRef : undefined} aria-pressed={pick === bin} onClick={() => setPicks((p) => ({ ...p, [item.id]: bin }))}>
                      {bin === "rules" ? "Hand-written rules" : "Learned from examples"}
                    </button>
                  ))}
                </div>
              </fieldset>
              <p className="warmup__reply" aria-live="polite">
                {pick && (
                  <>
                    <span className="warmup__mark" aria-hidden="true">{right ? "✓" : "✗"}</span>
                    <strong>{right ? "Yes. " : "Not quite. "}{item.category === "rules" ? "Hand-written rules." : "Learned from examples."}</strong> {item.swap}
                  </>
                )}
              </p>
            </li>
          );
        })}
      </ol>
      <div className="warmup__foot">
        <p className="warmup__count" aria-live="polite">{done} of {F1_WARMUP.length} sorted · not scored</p>
        {done > 0 && <button type="button" className="button" onClick={() => {
          setPicks({});
          firstBinRef.current?.focus();
        }}>Sort again</button>}
      </div>
    </div>
  );
}
