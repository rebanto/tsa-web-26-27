/**
 * The engine's views, shared by the corner panel (EngineRail), Your path and
 * the How the engine works page: estimate bars, the estimate chart and the
 * change feed. Each reads one engine view (src/core/engine/client.ts) or a
 * replayed one, so the same parts can show any moment of a history.
 */
import { BKT, type MechanismState } from "../../core/engine/knowledge";
import type { EngineCatalog } from "../../core/engine/catalog";
import type { Change, Timeline } from "../../core/engine/timeline";
import { cn } from "@/lib/utils";

type View = Pick<Timeline, "tracer" | "changes"> & { catalog: EngineCatalog };

const pct = (p: number) => `${Math.round(p * 100)}%`;

export { stopTitle } from "../../core/engine/stop-title";

export type EstimateStatus = "shown" | "weak" | "learning";
export function estimateStatus(state: Pick<MechanismState, "p" | "answers">): EstimateStatus {
  if (state.p >= BKT.mastered) return "shown";
  if (state.answers >= 2 && state.p < BKT.weak) return "weak";
  return "learning";
}
const STATUS: Record<EstimateStatus, { mark: string; text: string }> = {
  shown: { mark: "✓", text: "Shown" },
  weak: { mark: "✗", text: "Needs work" },
  learning: { mark: "~", text: "Learning" },
};

/** Mechanisms with evidence, most recent first. */
export function activeStates(view: View): MechanismState[] {
  return [...view.tracer.knowledge.values()].filter((s) => s.answers > 0).sort((a, b) => (b.lastAt ?? 0) - (a.lastAt ?? 0));
}

export function EstimateBars({ engine, limit = 8 }: { engine: View; limit?: number }) {
  const states = activeStates(engine).slice(0, limit);
  if (!states.length) return <p className="text-sm text-muted-foreground">No answers yet. Answer a check in any lesson and the first bar appears here.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {states.map((s) => {
        const status = estimateStatus(s);
        return (
          <li key={s.mechanism} className="engine-bar" data-status={status}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">{engine.catalog.labels[s.mechanism] ?? s.mechanism}</span>
              <span className="engine-bar__status text-xs font-semibold whitespace-nowrap">
                <span aria-hidden="true">{STATUS[status].mark} </span>{STATUS[status].text} · <span className="tabular-nums">{pct(s.p)}</span>
              </span>
            </div>
            <div className="engine-bar__track" role="img" aria-label={`Estimate ${pct(s.p)}; mastered at ${pct(BKT.mastered)}`}>
              <span className="engine-bar__prior" style={{ left: `${s.prior * 100}%` }} aria-hidden="true" />
              <span className="engine-bar__fill" style={{ width: `${s.p * 100}%` }} />
              <span className="engine-bar__goal" style={{ left: `${BKT.mastered * 100}%` }} aria-hidden="true" />
            </div>
            <p className="text-xs text-muted-foreground">
              {s.right} of {s.answers} right{s.misconception ? <> · last mix-up: “{s.misconception}”</> : null}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

const SERIES = ["var(--color-primary)", "var(--color-tools)", "var(--color-ethics)"];

/**
 * Stepped lines: each answer is one step on the x-axis, and the line holds
 * its value until the next answer (an estimate doesn't drift between answers,
 * so the line isn't smoothed). The dashed line is the mastery threshold.
 */
export function EstimateChart({ engine, mechanisms, height = 140 }: { engine: View; mechanisms?: string[]; height?: number }) {
  const obs = engine.tracer.observations;
  const chosen = (mechanisms ?? activeStates(engine).slice(0, 3).map((s) => s.mechanism)).slice(0, 3);
  if (!obs.length || !chosen.length) return <p className="text-sm text-muted-foreground">The chart starts with your first answer.</p>;
  const W = 320;
  const H = height;
  const pad = { l: 30, r: 8, t: 8, b: 20 };
  const n = obs.length;
  const x = (i: number) => pad.l + (n <= 1 ? 0 : (i / (n - 1)) * (W - pad.l - pad.r));
  const y = (p: number) => pad.t + (1 - p) * (H - pad.t - pad.b);
  const lines = chosen.map((m) => {
    const state = engine.tracer.knowledge.get(m as never);
    let p = state?.prior ?? 0.1;
    let d = `M${x(0)} ${y(p)}`;
    obs.forEach((o, i) => {
      if (o.mechanism !== m) return;
      d += `H${x(i)}V${y(o.after)}`;
      p = o.after;
    });
    d += `H${x(n - 1)}`;
    return { m, d, p };
  });
  return (
    <figure className="flex flex-col gap-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Estimates over ${n} answers: ${lines.map((l) => `${engine.catalog.labels[l.m] ?? l.m} now ${pct(l.p)}`).join(", ")}.`}>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--color-border)" strokeWidth="1" />
            <text x={pad.l - 6} y={y(t) + 3} textAnchor="end" fontSize="9" fill="var(--color-muted-foreground)">{pct(t)}</text>
          </g>
        ))}
        <line x1={pad.l} x2={W - pad.r} y1={y(BKT.mastered)} y2={y(BKT.mastered)} stroke="var(--color-ok)" strokeDasharray="3 3" strokeWidth="1" />
        <text x={W - pad.r} y={y(BKT.mastered) - 3} textAnchor="end" fontSize="9" fill="var(--color-ok)">mastered</text>
        {lines.map((l, i) => (
          <path key={l.m} d={l.d} fill="none" stroke={SERIES[i]} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="engine-chart__line" />
        ))}
        <text x={W - pad.r} y={H - 4} textAnchor="end" fontSize="9" fill="var(--color-muted-foreground)">answer {n}</text>
        <text x={pad.l} y={H - 4} fontSize="9" fill="var(--color-muted-foreground)">answer 1</text>
      </svg>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {lines.map((l, i) => (
          <span key={l.m} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 rounded" style={{ background: SERIES[i] }} aria-hidden="true" />
            {engine.catalog.labels[l.m] ?? l.m} <span className="tabular-nums">{pct(l.p)}</span>
          </span>
        ))}
        <span>n = {n} answers</span>
      </figcaption>
    </figure>
  );
}

const time = (at: number) => new Date(at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export function ChangeFeed({ engine, limit, changes }: { engine: View; limit?: number; changes?: Change[] }) {
  const list = [...(changes ?? engine.changes)].reverse().slice(0, limit ?? Infinity);
  if (!list.length) return <p className="text-sm text-muted-foreground">No changes yet. Your path changes when your answers show something new.</p>;
  return (
    <ol className="engine-feed">
      {list.map((c, i) => (
        <li key={`${c.event}-${i}`} className="engine-feed__item" data-kind={c.kind}>
          <time className="text-xs text-muted-foreground tabular-nums" dateTime={new Date(c.at).toISOString()}>{time(c.at)}</time>
          <p className="text-sm">{c.text}</p>
          {c.evidence.length > 0 && (
            <p className="flex flex-wrap gap-1.5">
              {c.evidence.slice(0, 3).map((e, j) => (
                <span key={j} className={cn("engine-chip", e.correct ? "engine-chip--ok" : "engine-chip--bad")}>
                  <span aria-hidden="true">{e.correct ? "✓" : "✗"}</span>
                  <span className="sr-only">{e.correct ? "Right" : "Wrong"}: </span>
                  {engine.catalog.labels[e.mechanism] ?? e.mechanism} <span className="tabular-nums">{pct(e.before)} → {pct(e.after)}</span>
                </span>
              ))}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

const GROUPS: { status: EstimateStatus; title: string; mark: string }[] = [
  { status: "weak", title: "Needs work", mark: "✗" },
  { status: "learning", title: "Still learning", mark: "~" },
  { status: "shown", title: "You've shown it", mark: "✓" },
];

/**
 * What the engine thinks you know, in three plain groups (the simple view for
 * the panel and Your path). The exact estimates are in each item's title and
 * on /engine/.
 */
export function KnowledgeGroups({ engine }: { engine: View }) {
  const states = activeStates(engine);
  if (!states.length) return <p className="text-sm text-muted-foreground">Nothing yet. Answer a check in any lesson and it starts here.</p>;
  return (
    <div className="flex flex-col gap-3">
      {GROUPS.map(({ status, title, mark }) => {
        const items = states.filter((s) => estimateStatus(s) === status);
        if (!items.length) return null;
        return (
          <div key={status} className="flex flex-col gap-1.5">
            <p className="engine-group__title text-xs font-semibold" data-status={status}><span aria-hidden="true">{mark} </span>{title}</p>
            <ul className="flex flex-wrap gap-1.5">
              {items.map((s) => (
                <li key={s.mechanism} className="engine-pill" data-status={status} title={`The engine's estimate: ${pct(s.p)} · ${s.right} of ${s.answers} right`}>
                  {engine.catalog.labels[s.mechanism] ?? s.mechanism}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
