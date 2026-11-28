/**
 * Model Explorer island (/labs/models/): filters, four charts and the
 * "pick for my task" helper over the dated snapshot in ./data.ts. Everything
 * is computed in the browser from that data; nothing is fetched or generated.
 */
// cspell:ignore xhigh ttft
import { useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fieldClass, textClass } from "@/components/puzzles/fields";
import { cn } from "@/lib/utils";
import { dot, linear, log, Plot, PLOT_MARGIN, useWidth, type Point } from "../charts";
import { CHECKED_ON, MODELS, sourceId, top, type Effort, type Model } from "./data";

type Weights = "all" | "closed" | "open";

export const money = (n: number) => (n < 0.01 ? `$${n.toFixed(3)}` : `$${n.toFixed(2)}`);
export const tokens = (n: number) => (n >= 1_000_000 ? `${n / 1_000_000}M` : `${n / 1000}k`);
const monthDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
/** The made-up sample job in the picker: 10,000 tokens in, 2,000 out. */
export const sampleCost = (m: Model) => (10_000 * m.input + 2_000 * m.output) / 1_000_000;
const effortName = (e: Effort) => (e.level === "default" ? "" : ` (${e.level})`);

function describe(m: Model, e: Effort = top(m)) {
  return `${m.name}${effortName(e)}: score ${e.index}, ${money(m.input)} in / ${money(m.output)} out per 1M tokens, ${e.minutes} min per task, ${tokens(m.context)} context, ${m.open ? "open weights" : "closed"}.`;
}

const chip = textClass.chip;

export default function ModelExplorer() {
  const [weights, setWeights] = useState<Weights>("all");
  const [selected, setSelected] = useState<string>("gpt-6-2-sol");
  const [efforts, setEfforts] = useState(false);
  const [selectedEffort, setSelectedEffort] = useState<string | null>(null);
  const modelsFor = (filter: Weights) => MODELS.filter((m) => filter === "all" || (filter === "open") === m.open);
  const shown = modelsFor(weights);
  const pick = MODELS.find((m) => m.id === selected)!;
  function selectModel(id: string) {
    setSelected(id);
    setSelectedEffort(null);
  }
  function filterModels(filter: Weights) {
    setWeights(filter);
    const models = modelsFor(filter);
    if (!models.some((m) => m.id === selected)) selectModel(models[0]!.id);
  }
  const best = shown.toSorted((a, b) => top(b).index - top(a).index)[0];
  const cheapest = shown.toSorted((a, b) => a.input - b.input)[0];
  const fastest = shown.toSorted((a, b) => top(a).minutes - top(b).minutes)[0];

  // Best-value frontier: each model that beats every cheaper model's score.
  const frontier: Model[] = [];
  for (const m of shown.toSorted((a, b) => a.input - b.input || top(b).index - top(a).index)) {
    if (!frontier.length || top(m).index > top(frontier.at(-1)!).index) frontier.push(m);
  }

  const point = (m: Model, x: number, y: number, e: Effort = top(m)): Point => ({
    id: e === top(m) ? m.id : `${m.id}:${e.level}`,
    x, y, kind: m.open ? "b" : "a", describe: describe(m, e), secondary: e !== top(m),
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Show models">
          {(["all", "closed", "open"] as const).map((w) => (
            <button key={w} type="button" className={chip} aria-pressed={weights === w} onClick={() => filterModels(w)}>
              {w === "all" ? `All ${MODELS.length}` : w === "closed" ? `Closed ${MODELS.filter((m) => !m.open).length}` : `Open weights ${MODELS.filter((m) => m.open).length}`}
            </button>
          ))}
        </div>
        <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground" aria-hidden="true">
          {dot("a", "Closed: weights kept private")}
          {dot("b", "Open weights: anyone can download them")}
        </p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="flex min-w-0 flex-col gap-4 rounded-2xl bg-card p-4 shadow-card sm:p-6">
      <Tabs defaultValue="price">
        <TabsList aria-label="Charts" className="mx-0 grid grid-cols-2 overflow-visible px-0 sm:flex">
          <TabsTrigger value="price" className="justify-center px-2 sm:px-4">Score vs price</TabsTrigger>
          <TabsTrigger value="speed" className="justify-center px-2 sm:px-4">Score vs speed</TabsTrigger>
          <TabsTrigger value="time" className="justify-center px-2 sm:px-4">Over time</TabsTrigger>
          <TabsTrigger value="context" className="justify-center px-2 sm:px-4">Context</TabsTrigger>
        </TabsList>

        <TabsContent value="price" className="flex flex-col gap-3">
          <Plot
            title="Intelligence Index vs input price"
            summary={`Higher means a higher benchmark score. ${best?.name} scores highest; ${cheapest?.name} ties for or has the lowest input price.`}
            points={shown.map((m) => point(m, m.input, top(m).index))}
            x={(w) => log([0.08, 10], [PLOT_MARGIN.left, w - PLOT_MARGIN.right], [0.1, 0.3, 1, 3, 10], (v) => `$${v}`)}
            y={(h) => linear([0, 70], [h - PLOT_MARGIN.bottom, PLOT_MARGIN.top], [0, 20, 40, 60], String)}
            xLabel="US$ per 1M input tokens (log scale)" yLabel="Index score" selected={selected} onSelect={selectModel}
            under={(sx, sy) => (
              <polyline fill="none" strokeWidth={1.5} strokeDasharray="5 4" strokeLinejoin="round" className="stroke-muted-foreground"
                points={frontier.flatMap((m, i) => {
                  const next = frontier[i + 1];
                  const here = `${sx(m.input)},${sy(top(m).index)}`;
                  return [here, `${sx(next?.input ?? 10)},${sy(top(m).index)}`];
                }).join(" ")} />
            )}
          />
          <p className={textClass.meta}>The dashed line shows the highest score available at each input price. It steps up at {frontier.map((m) => m.name).join(", ")}.</p>
        </TabsContent>

        <TabsContent value="speed" className="flex flex-col gap-3">
          <label className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold text-foreground">
            <input type="checkbox" className="size-5 accent-primary" checked={efforts} onChange={(e) => setEfforts(e.target.checked)} />
            Show every effort level
          </label>
          <Plot
            title="Intelligence Index vs minutes per task"
            summary={efforts ? "Lines join each model's effort levels: more effort usually means a higher score and a longer wait." : `Left is faster. ${fastest?.name} finishes fastest at its top setting.`}
            points={shown.flatMap((m) => (efforts ? m.efforts : [top(m)]).map((e) => point(m, e.minutes, e.index, e)))}
            x={(w) => linear([0, 42], [PLOT_MARGIN.left, w - PLOT_MARGIN.right], [0, 10, 20, 30, 40], String)}
            y={(h) => linear([0, 70], [h - PLOT_MARGIN.bottom, PLOT_MARGIN.top], [0, 20, 40, 60], String)}
            xLabel="Minutes per test task" yLabel="Index score" selected={efforts ? selectedEffort ?? selected : selected}
            onSelect={(id) => {
              setSelected(id.split(":")[0]!);
              setSelectedEffort(id);
            }}
            under={efforts ? (sx, sy) => shown.filter((m) => m.efforts.length > 1).map((m) => (
              <polyline key={m.id} fill="none" strokeWidth={m.id === selected ? 2 : 1} strokeLinejoin="round"
                className={cn(m.open ? "labs-viz__line-b" : "labs-viz__line-a", m.id !== selected && "opacity-40")}
                points={m.efforts.map((e) => `${sx(e.minutes)},${sy(e.index)}`).join(" ")} />
            )) : undefined}
          />
          <p className={textClass.meta}>
            {efforts
              ? `Artificial Analysis tested more than one effort level for ${shown.filter((m) => m.efforts.length > 1).length} of the ${shown.length} models shown.`
              : "Time per task is an estimate based on output length and speed, weighted across the tests."}
          </p>
        </TabsContent>

        <TabsContent value="time" className="flex flex-col gap-3">
          <Timeline shown={shown} selected={selected} onSelect={selectModel} point={point} />
          <p className={textClass.meta}>Models are placed by release date and scored on the same version of the test. The line shows the highest score among the models shown up to each date.</p>
        </TabsContent>

        <TabsContent value="context" className="flex flex-col gap-3">
          <ContextBars shown={shown} selected={selected} onSelect={selectModel} />
          <p className={textClass.meta}>The context window is how many tokens a model can read at once. It tells you what fits, not how well the model reads it.</p>
        </TabsContent>
      </Tabs>
      </div>
      <ModelCard m={pick} models={shown} onSelect={selectModel} />
      </div>
      <Picker />
    </div>
  );
}

function Timeline({ shown, selected, onSelect, point }: { shown: Model[]; selected: string; onSelect: (id: string) => void; point: (m: Model, x: number, y: number) => Point }) {
  const sorted = shown.toSorted((a, b) => day(a.released) - day(b.released));
  // Best Intelligence Index released so far, as a step line.
  let best = -Infinity;
  const steps: [number, number][] = [];
  for (const m of sorted) {
    if (top(m).index > best) {
      if (steps.length) steps.push([day(m.released), best]);
      best = top(m).index;
      steps.push([day(m.released), best]);
    }
  }
  const start = day("2026-08-01");
  const end = day("2026-12-01");
  if (steps.length) steps.push([day(CHECKED_ON), best]);
  const months = ["2026-08-01", "2026-09-01", "2026-10-01", "2026-11-01", "2026-12-01"];
  return (
    <Plot
      title="Intelligence Index by release date"
      summary={`From ${sorted[0] ? monthDay(sorted[0].released) : ""} to ${sorted.at(-1) ? monthDay(sorted.at(-1)!.released) : ""} 2026, the best score rose to ${best}.`}
      points={shown.map((m) => ({ ...point(m, day(m.released), top(m).index), describe: `${monthDay(m.released)}, 2026. ${describe(m)}` }))}
      x={(w) => linear([start, end], [PLOT_MARGIN.left, w - PLOT_MARGIN.right], months.map(day), (v) => new Date(v * 86_400_000).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }))}
      y={(h) => linear([0, 70], [h - PLOT_MARGIN.bottom, PLOT_MARGIN.top], [0, 20, 40, 60], String)}
      xLabel="Release date (2026)" yLabel="Index score" selected={selected} onSelect={onSelect}
      under={(sx, sy) => <polyline fill="none" strokeWidth={2} strokeDasharray="4 3" className="stroke-muted-foreground" points={steps.map(([x, y]) => `${sx(x)},${sy(y)}`).join(" ")} />}
    />
  );
}

function ContextBars({ shown, selected, onSelect }: { shown: Model[]; selected: string; onSelect: (id: string) => void }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const rows = shown.toSorted((a, b) => b.context - a.context || a.name.localeCompare(b.name));
  const max = 1_000_000;
  const bar = Math.max(width - 8, 120);
  return (
    <figure className="labs-viz flex flex-col gap-2">
      <figcaption className="text-sm font-semibold text-foreground">Context window, in tokens</figcaption>
      <div ref={ref}>
        <ul className="flex flex-col gap-1" aria-label="Context window by model">
          {rows.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => onSelect(m.id)} aria-pressed={m.id === selected}
                className="flex min-h-11 w-full flex-col justify-center gap-1 rounded-md px-1 py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-accent pointer-fine:min-h-8">
                <span className="flex justify-between gap-3 text-xs"><span className="font-semibold text-foreground">{m.name}</span>{" "}<span className="tabular-nums text-muted-foreground">{tokens(m.context)} tokens</span></span>
                <svg width={bar} height="8" aria-hidden="true" className={m.open ? "labs-viz__b" : "labs-viz__a"}>
                  <rect x="0" y="0" width={(bar * m.context) / max} height="8" rx="4" className="labs-viz__bar" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

function ModelCard({ m, models, onSelect }: { m: Model; models: Model[]; onSelect: (id: string) => void }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-card p-5 shadow-card lg:sticky lg:top-20" aria-labelledby="mx-card-title" aria-live="polite">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 id="mx-card-title" className="text-lg font-semibold text-foreground">{m.name}</h3>
          <p className={textClass.meta}>{m.maker} · {m.open ? "Open weights" : "Closed"} · released {monthDay(m.released)}, 2026</p>
        </div>
        <label className="flex flex-col gap-1">
          <span className={fieldClass.label}>Model</span>
          <select className={fieldClass.select} value={m.id} onChange={(e) => onSelect(e.target.value)}>
            {models.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </label>
      </div>
      <dl className="grid grid-cols-2 gap-2">
        {[
          ["Top score", String(top(m).index)],
          ["Input / 1M", money(m.input)],
          ["Output / 1M", money(m.output)],
          ["Context", tokens(m.context)],
        ].map(([k, v]) => (
          <div key={k} className={textClass.tile}><dt className={textClass.statLabel}>{k}</dt><dd className="text-xl font-bold tabular-nums text-foreground">{v}</dd></div>
        ))}
      </dl>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">{m.name} at each effort level</caption>
          <thead><tr className="border-b border-border text-left text-muted-foreground"><th className="py-2 font-semibold">Effort</th><th className="py-2 text-right font-semibold">Score</th><th className="py-2 text-right font-semibold">Min/task</th><th className="py-2 text-right font-semibold">1st token</th></tr></thead>
          <tbody>
            {m.efforts.map((e) => (
              <tr key={e.level} className="border-b border-border">
                <td className="py-2">{e.level === "default" ? "One setting" : e.level}</td>
                <td className="py-2 text-right tabular-nums">{e.index}</td>
                <td className="py-2 text-right tabular-nums">{e.minutes}</td>
                <td className="py-2 text-right tabular-nums">{e.ttft} s</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={textClass.meta}>
        Source: <a className={textClass.link} href={`https://artificialanalysis.ai/models/${m.id}`}>Artificial Analysis</a>, checked <time dateTime={CHECKED_ON}>Nov 27, 2026</time>. Prices are from {m.maker}’s own API. <a className={textClass.link} href={`/references/#${sourceId(m)}`}>In References</a>
      </p>
    </section>
  );
}

type Goal = "score" | "cost" | "speed";

/** "Pick for my task": filter by need, then rank by the one thing that matters most. */
function Picker() {
  const [goal, setGoal] = useState<Goal>("cost");
  const [minScore, setMinScore] = useState(40);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const results = useMemo(() => {
    return MODELS.filter((m) => (!open || m.open) && (!long || m.context >= 1_000_000))
      .map((m) => {
        // The quickest effort level that still reaches the minimum score.
        const ok = m.efforts.filter((e) => e.index >= minScore).toSorted((a, b) => a.minutes - b.minutes);
        return { m, e: goal === "score" ? top(m) : ok[0] };
      })
      .filter((r): r is { m: Model; e: Effort } => r.e !== undefined && r.e.index >= minScore)
      .toSorted((a, b) =>
        goal === "score" ? b.e.index - a.e.index || sampleCost(a.m) - sampleCost(b.m)
          : goal === "cost" ? sampleCost(a.m) - sampleCost(b.m) || b.e.index - a.e.index
            : a.e.minutes - b.e.minutes || b.e.index - a.e.index)
      .slice(0, 3);
  }, [goal, minScore, open, long]);

  return (
    <section className="flex flex-col gap-5 rounded-xl bg-card p-5 shadow-card sm:p-6" aria-labelledby="mx-pick-title">
      <div className="flex flex-col gap-1">
        <h2 id="mx-pick-title" className={textClass.block}>Pick for my task</h2>
        <p className={textClass.meta}>Set what you need. The list re-sorts from the same numbers.</p>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className={cn(fieldClass.label, "mb-2")}>What matters most?</legend>
        <div className="flex flex-wrap gap-2">
          {([["cost", "Lowest cost"], ["speed", "Fastest"], ["score", "Highest score"]] as const).map(([g, label]) => (
            <button key={g} type="button" className={chip} aria-pressed={goal === g} onClick={() => setGoal(g)}>{label}</button>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-2">
        <span className={fieldClass.label}>Lowest score you’d accept: <span className="tabular-nums">{minScore}</span></span>
        <input type="range" min={0} max={60} step={5} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} className="h-11 w-full accent-primary" />
      </label>
      <div className="flex flex-col gap-1">
        <label className="flex min-h-11 items-center gap-3 text-sm text-foreground">
          <input type="checkbox" className="size-5 accent-primary" checked={open} onChange={(e) => setOpen(e.target.checked)} />
          Must be open weights (to run it on your own computer or server)
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm text-foreground">
          <input type="checkbox" className="size-5 accent-primary" checked={long} onChange={(e) => setLong(e.target.checked)} />
          Reads very long inputs (needs a 1M-token window)
        </label>
      </div>
      <div aria-live="polite" className="flex flex-col gap-3">
        {results.length === 0 ? (
          <p className="rounded-lg bg-muted p-4 text-sm text-foreground">No model here meets all of that. Lower the score or clear a box.</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {results.map(({ m, e }, i) => (
              <li key={m.id} className="flex flex-col gap-1 rounded-lg bg-muted p-4">
                <span className="font-semibold text-foreground">{i + 1}. {m.name}{effortName(e)}</span>
                <span className="text-sm text-muted-foreground tabular-nums">
                  Score {e.index} · {e.minutes} min per task · sample job {money(sampleCost(m))}
                </span>
              </li>
            ))}
          </ol>
        )}
        <p className={textClass.meta}>The sample job is made up: 10,000 tokens in and 2,000 out, at each maker’s listed price. Then try your top pick on three real examples of your own work.</p>
      </div>
    </section>
  );
}
