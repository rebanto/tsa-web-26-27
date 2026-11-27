/**
 * F22 figure: one attention head, worked out live. Pick the word that asks
 * (the query), and every earlier word gets a score q·k / √2, a softmax weight
 * and a share of its value. The grid shows every position's weights at once.
 * All math: src/figures/toy-transformer.ts.
 */
import { useId, useState } from "react";
import { D_K, OBJECTS, SUBJECTS, key, query, run, sentence, value, type ObjectNoun, type Subject } from "./toy-transformer";
import { Segmented, fmt, ScrollRegion } from "./ShortLessonParts";

const opts = <T extends string>(values: readonly T[]) => values.map((v) => ({ id: v, label: v }));
const STRENGTHS = [0, 0.5, 1, 1.5, 2];
const vec = (v: readonly number[]) => `[${v.map((n) => fmt(n, 1)).join(", ")}]`;

export function F22Attention() {
  const id = useId();
  const [subject, setSubject] = useState<Subject>("keys");
  const [object, setObject] = useState<ObjectNoun>("cabinet");
  const [at, setAt] = useState(2);
  const [strength, setStrength] = useState(1);
  const tokens = sentence(subject, object);
  const r = run(tokens, { strength });
  const pos = r.positions[at]!;
  const q = query(pos.input, strength);
  const row = pos.attention;
  const top = row.weights.indexOf(Math.max(...row.weights));
  const even = Math.max(...row.weights) - Math.min(...row.weights) < 1e-9;

  return (
    <div className="slf">
      <p className="slf__note">Worked example from the hand-set toy Transformer.</p>
      <div className="slf__controls">
        <Segmented legend="Subject" name={`${id}-s`} value={subject} options={opts(SUBJECTS)} onChange={setSubject} />
        <Segmented legend="Last noun" name={`${id}-o`} value={object} options={opts(OBJECTS)} onChange={setObject} />
      </div>
      <div>
        <p className="slf__label" id={`${id}-q`}>The word that asks (tap one)</p>
        <ul className="slt" aria-labelledby={`${id}-q`}>
          {tokens.map((t, i) => (
            <li key={i}><button type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{i + 1} {t}</button></li>
          ))}
        </ul>
      </div>
      <div className="slider">
        <label htmlFor={`${id}-k`}>Query length × <span className="mono">{fmt(strength, 1)}</span></label>
        <input id={`${id}-k`} type="range" min={0} max={STRENGTHS.length - 1} step={1} value={STRENGTHS.indexOf(strength)}
          aria-valuetext={`times ${strength}`} onChange={(e) => setStrength(STRENGTHS[Number(e.target.value)]!)} />
      </div>
      <p className="slf__readout mono">query q = {vec(q)} · each key k = [noun, position]</p>
      <ScrollRegion label="Attention worked out">
        <table className="table">
          <caption>Word {at + 1} “{pos.token}” looks at itself and every word before it</caption>
          <thead><tr><th scope="col">Word</th><th scope="col" className="num">key k</th><th scope="col" className="num">q·k / √{D_K}</th><th scope="col" className="num">weight</th><th scope="col" className="num">value (number)</th><th scope="col" className="num">weight × value</th></tr></thead>
          <tbody>
            {row.weights.map((w, j) => {
              const v = value(r.positions[j]!.input)[1]!;
              return (
                <tr key={j} data-current={(!even && j === top) || undefined}>
                  <th scope="row" className="mono">{j + 1} {tokens[j]}</th>
                  <td className="num mono">{vec(key(r.positions[j]!.input))}</td>
                  <td className="num mono">{fmt(row.scores[j]!)}</td>
                  <td className="num mono">{fmt(w, 3)}</td>
                  <td className="num mono">{fmt(v, 1)}</td>
                  <td className="num mono">{fmt(w * v, 3)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot><tr><th scope="row" colSpan={5}>Sum: what attention adds to word {at + 1}’s number</th><td className="num mono"><strong>{fmt(row.output[1]!, 3)}</strong></td></tr></tfoot>
        </table>
      </ScrollRegion>
      <figure className="slf__panel slf__results">
        <figcaption>Every word’s weights (rows ask, columns answer)</figcaption>
        <ScrollRegion label="All attention weights">
          <table className="table">
            <thead><tr><th scope="col">Asks ↓</th>{tokens.map((t, j) => <th key={j} scope="col" className="num mono">{j + 1} {t}</th>)}</tr></thead>
            <tbody>{r.positions.map((p, i) => (
              <tr key={i} data-current={i === at || undefined}>
                <th scope="row" className="mono">{i + 1} {p.token}</th>
                {tokens.map((_, j) => (
                  <td key={j} className="num mono" style={j <= i ? { background: `color-mix(in srgb, var(--accent) ${Math.round(p.attention.weights[j]! * 45)}%, transparent)` } : undefined}>
                    {j <= i ? fmt(p.attention.weights[j]!) : "·"}
                  </td>
                ))}
              </tr>
            ))}</tbody>
          </table>
        </ScrollRegion>
        <p className="slf__note">A dot means masked: a word can’t look at words after it.</p>
      </figure>
      <p className="slf__status" role="status">{even
        ? `Every score ties, so word ${at + 1} “${pos.token}” splits its weight evenly over ${row.weights.length} words.`
        : `Word ${at + 1} “${pos.token}” gives the most weight to word ${top + 1} “${tokens[top]}” (${fmt(row.weights[top]!)}).`}</p>
    </div>
  );
}
