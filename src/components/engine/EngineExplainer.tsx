/**
 * The small interactive on /engine/: pick a starting estimate, press Right or
 * Wrong, and watch the real bktUpdate (src/core/engine/knowledge.ts) move it.
 */
import { useState } from "react";
import { BKT, bktUpdate } from "../../core/engine/knowledge";
import { Button } from "../ui/button";

const MAX_STEPS = 16;
const pct = (p: number) => `${Math.round(p * 100)}%`;

export function BktPlayground() {
  const [prior, setPrior] = useState(0.1);
  const [answers, setAnswers] = useState<boolean[]>([]);

  const path = [prior];
  for (const a of answers) path.push(bktUpdate(path.at(-1)!, a));
  const now = path.at(-1)!;
  const answer = (correct: boolean) => setAnswers((a) => (a.length >= MAX_STEPS ? a : [...a, correct]));

  const W = 320;
  const H = 170;
  const pad = { l: 34, r: 10, t: 10, b: 30 };
  const x = (i: number) => pad.l + (i / MAX_STEPS) * (W - pad.l - pad.r);
  const y = (p: number) => pad.t + (1 - p) * (H - pad.t - pad.b);
  let d = `M${x(0)} ${y(path[0]!)}`;
  for (let i = 1; i < path.length; i++) d += `H${x(i)}V${y(path[i]!)}`;
  const mastered = now >= BKT.mastered;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5" role="group" aria-labelledby="bkt-play-title">
      <h3 id="bkt-play-title" className="font-semibold">Try it: move one estimate</h3>
      <label className="flex flex-col gap-1.5 text-sm">
        <span>
          Starting estimate: <span className="font-semibold tabular-nums">{pct(prior)}</span>
        </span>
        <input
          type="range" min={0.05} max={0.5} step={0.05} value={prior}
          onChange={(e) => setPrior(Number(e.target.value))}
          className="w-full accent-[var(--color-primary)]"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" onClick={() => answer(true)} disabled={answers.length >= MAX_STEPS}>
          <span aria-hidden="true">✓ </span>Right
        </Button>
        <Button type="button" variant="secondary" onClick={() => answer(false)} disabled={answers.length >= MAX_STEPS}>
          <span aria-hidden="true">✗ </span>Wrong
        </Button>
        <Button type="button" variant="ghost" onClick={() => setAnswers([])} disabled={!answers.length}>Reset</Button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-xl" role="img"
        aria-label={`Estimate after ${answers.length} answers: ${pct(now)}. Mastered at ${pct(BKT.mastered)}.`}>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--color-border)" />
            <text x={pad.l - 6} y={y(t) + 3} textAnchor="end" fontSize="9" fill="var(--color-muted-foreground)">{pct(t)}</text>
          </g>
        ))}
        <line x1={pad.l} x2={W - pad.r} y1={y(BKT.mastered)} y2={y(BKT.mastered)} stroke="var(--color-ok)" strokeDasharray="3 3" />
        <text x={W - pad.r} y={y(BKT.mastered) - 3} textAnchor="end" fontSize="9" fill="var(--color-ok)">mastered, 95%</text>
        <path d={d} fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinejoin="miter" />
        {answers.map((a, i) => (
          <text key={i} x={x(i + 1)} y={H - 14} textAnchor="middle" fontSize="10" fontWeight="700" fill={a ? "var(--color-ok)" : "var(--color-bad)"}>
            {a ? "✓" : "✗"}
          </text>
        ))}
        <text x={pad.l} y={H - 2} fontSize="9" fill="var(--color-muted-foreground)">start</text>
        <text x={W - pad.r} y={H - 2} textAnchor="end" fontSize="9" fill="var(--color-muted-foreground)">answer {MAX_STEPS}</text>
      </svg>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        n = {answers.length} {answers.length === 1 ? "answer" : "answers"}. Estimate now{" "}
        <span className="font-semibold text-foreground tabular-nums">{pct(now)}</span>
        {mastered ? <> <span aria-hidden="true">✓ </span>Shown. The engine counts it as mastered.</> : answers.length === 0 ? ". Press Right or Wrong." : "."}
        {answers.length >= MAX_STEPS ? " That is the most this chart holds. Reset to start again." : ""}
      </p>
    </div>
  );
}
