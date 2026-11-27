/**
 * F23 figure, one per recorded reply: multiply the recorded token
 * probabilities one at a time to get the chance of the whole reply, then
 * check the reply against a source. Rendered inside the reply's
 * ProvenanceCard (src/experiences/fundamentals/f23-hallucinations.astro).
 */
import { useState } from "react";
import { pct, runningProduct, showToken, type ScoredToken } from "./f23-reply-score";

export interface ReplyScoreProps {
  tokens: ScoredToken[];
  verdict: { ok: boolean; text: string; source: { href: string; label: string } };
}

export function F23ReplyScore({ tokens, verdict }: ReplyScoreProps) {
  const [shown, setShown] = useState(0);
  const [checked, setChecked] = useState(false);
  const products = runningProduct(tokens);
  const total = shown ? products[shown - 1]! : 1;
  const done = shown === tokens.length;

  return (
    <div className="slf">
      <ol className="slt" aria-label="Recorded tokens and their probabilities">
        {tokens.map((t, i) => (
          <li key={i}><span>{showToken(t.token)}&nbsp;<span className="slf__note">{i < shown ? pct(t.p) : "?"}</span></span></li>
        ))}
      </ol>
      <ul className="slb" aria-label="Product of recorded token chances">
        <li data-top={done || undefined}>
          <span>{done ? "All shown tokens" : shown === 0 ? "Start" : `First ${shown}`}</span>
          <span className="slb__track" aria-hidden="true"><span className="slb__fill" style={{ width: `${total * 100}%` }} /></span>
          <span className="slb__num mono">{pct(total)}</span>
        </li>
      </ul>
      <p className="slf__readout mono" aria-live="polite">
        {shown === 0 ? "Start at 100% before multiplying any tokens." : tokens.slice(0, shown).map((t) => pct(t.p)).join(" × ") + ` ≈ ${pct(total)}`}
      </p>
      <div className="slf__buttons">
        <button type="button" className="button" data-variant="primary" disabled={done} onClick={() => setShown(shown + 1)}>Multiply the next token</button>
        <button type="button" className="button" disabled={done} onClick={() => setShown(tokens.length)}>Multiply all</button>
        <button type="button" className="button" aria-pressed={checked} disabled={!done} onClick={() => setChecked(true)}>Check against a source</button>
      </div>
      {checked && (
        <p className="slv" data-ok={verdict.ok} role="status">
          <span aria-hidden="true">{verdict.ok ? "✓ " : "✗ "}</span>{verdict.text} Source: <a href={verdict.source.href}>{verdict.source.label}</a>.
        </p>
      )}
    </div>
  );
}
