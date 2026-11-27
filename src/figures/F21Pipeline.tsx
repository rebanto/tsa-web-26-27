/**
 * F21 figure: follow one sentence through the toy Transformer, stage by
 * stage, to the next-token chances. Turning attention off shows that it is
 * the only stage where the last position can use the other words.
 * All math: src/figures/toy-transformer.ts.
 */
import { useId, useState } from "react";
import { DIMS, NEXT_TOKENS, OBJECTS, SUBJECTS, run, sentence, type ObjectNoun, type Subject } from "./toy-transformer";
import { Bars, Segmented, fmt, pct, ScrollRegion } from "./ShortLessonParts";

const opts = <T extends string>(values: readonly T[]) => values.map((v) => ({ id: v, label: v }));

export function F21Pipeline({ links }: { links: { tokens?: string; embeddings?: string; temperature?: string } }) {
  const id = useId();
  const [subject, setSubject] = useState<Subject>("keys");
  const [object, setObject] = useState<ObjectNoun>("cabinet");
  const [attention, setAttention] = useState(true);
  const tokens = sentence(subject, object);
  const r = run(tokens, { attention });
  const last = r.positions.at(-1)!;
  const ranked = NEXT_TOKENS.map((t, i) => ({ label: t, p: r.probs[i]! })).sort((a, b) => b.p - a.p);
  const brought = last.attention.output[1]!;

  return (
    <div className="slf">
      <p className="slf__note">Toy Transformer with hand-set weights and four possible next tokens.</p>
      <div className="slf__controls">
        <Segmented legend="Subject" name={`${id}-s`} value={subject} options={opts(SUBJECTS)} onChange={setSubject} />
        <Segmented legend="Last noun" name={`${id}-o`} value={object} options={opts(OBJECTS)} onChange={setObject} />
        <label className="toggle">
          <input type="checkbox" role="switch" checked={attention} onChange={(e) => setAttention(e.target.checked)} />
          <span>Attention on</span>
        </label>
      </div>
      <ol className="slp">
        <li>
          <h3>1 · Tokens {links.tokens && <a href={links.tokens}>(Lesson 3)</a>}</h3>
          <ul className="slt" aria-label="Tokens">{tokens.map((t, i) => <li key={i}><span>{t}</span></li>)}</ul>
        </li>
        <li>
          <h3>2 · Embeddings + position {links.embeddings && <a href={links.embeddings}>(Lesson 8)</a>}</h3>
          <ScrollRegion label="Embeddings">
            <table className="table">
              <thead><tr><th scope="col">Token</th>{DIMS.slice(0, 4).map((d) => <th key={d} scope="col" className="num">{d}</th>)}</tr></thead>
              <tbody>{r.positions.map((p, i) => (
                <tr key={i} data-current={i === tokens.length - 1 || undefined}><th scope="row" className="mono">{p.token}</th>{p.input.slice(0, 4).map((v, j) => <td key={j} className="num mono">{fmt(v, 1)}</td>)}</tr>
              ))}</tbody>
            </table>
          </ScrollRegion>
          <p className="slf__note">Each word gets 6 numbers; the last two (says are, says is) start at 0. The position number shrinks along the sentence.</p>
        </li>
        <li>
          <h3>3 · Attention: what the last word looks at</h3>
          {attention && <Bars label="Attention from the last position" rows={r.positions.map((p, i) => ({ label: `${i + 1} ${p.token}`, p: last.attention.weights[i]! }))} />}
          <p className="slf__note">{attention
            ? `It adds ${fmt(brought)} to its number (${fmt(last.input[1]!)} on its own), so it now holds ${fmt(last.mixed[1]!)}.`
            : `Off: the last position keeps only its own number, ${fmt(last.input[1]!)}.`}</p>
        </li>
        <li>
          <h3>4 · MLP: the same small network at every position</h3>
          <p className="slf__readout mono">plural neuron {fmt(last.hidden[0])} · singular neuron {fmt(last.hidden[1])} → says are {fmt(last.final[4]!)}, says is {fmt(last.final[5]!)}</p>
        </li>
        <li>
          <h3>5 · Next-token chances {links.temperature && <a href={links.temperature}>(Lesson 5)</a>}</h3>
          <Bars label="Chance of each next token" rows={ranked} />
        </li>
      </ol>
      <p className="slf__status" role="status">“{tokens.join(" ")} …” → <strong>{ranked[0]!.label}</strong> ({pct(ranked[0]!.p)}){attention ? "" : ", with attention off"}.</p>
    </div>
  );
}
