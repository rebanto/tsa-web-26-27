// cspell:ignore abramoff
/**
 * Screening math (/labs/ai-x/life-sciences/). Uses the IDx-DR trial's
 * sensitivity and specificity (`abramoff-idx-dr-trial-2018`) on 1,000 made-up
 * people, to show how many flags are true when the disease is rare or common.
 */
import { useState } from "react";
import { fieldClass } from "@/components/puzzles/fields";
import "../labs.css";

export const SENSITIVITY = 0.872;
export const SPECIFICITY = 0.907;

export function screen(people: number, prevalence: number, sensitivity = SENSITIVITY, specificity = SPECIFICITY) {
  const sick = Math.round(people * prevalence);
  const tp = Math.round(sick * sensitivity);
  const fn = sick - tp;
  const healthy = people - sick;
  const tn = Math.round(healthy * specificity);
  const fp = healthy - tn;
  return { sick, tp, fn, fp, tn, ppv: tp + fp === 0 ? 0 : tp / (tp + fp) };
}

const COLS = 40;
const ROWS = 25;

export default function ScreeningMath() {
  const [pct, setPct] = useState(10);
  const { tp, fn, fp, tn, ppv } = screen(1000, pct / 100);
  // Fill the grid in order: true flags, false flags, missed, cleared.
  const cells = [...Array(tp).fill("tp"), ...Array(fp).fill("fp"), ...Array(fn).fill("fn"), ...Array(tn).fill("tn")] as string[];
  const s = 8;
  const gap = 2;
  return (
    <div className="labs-viz flex flex-col gap-4 rounded-xl bg-muted p-4 sm:p-5">
      <label className="flex flex-col gap-1">
        <span className={fieldClass.label}>Share of people screened who have the disease: <span className="tabular-nums">{pct}%</span> (made up)</span>
        <input type="range" min={1} max={30} value={pct} onChange={(e) => setPct(Number(e.target.value))} className="h-11 accent-primary" />
      </label>
      <svg viewBox={`0 0 ${COLS * (s + gap)} ${ROWS * (s + gap)}`} className="h-auto w-full max-w-[32rem]" role="img"
        aria-label={`1,000 people: ${tp} correctly flagged, ${fp} flagged but healthy, ${fn} missed, ${tn} correctly cleared.`}>
        {cells.map((c, i) => {
          const x = (i % COLS) * (s + gap);
          const y = Math.floor(i / COLS) * (s + gap);
          return c === "fn"
            ? <rect key={i} x={x + 0.75} y={y + 0.75} width={s - 1.5} height={s - 1.5} rx={1.5} fill="none" strokeWidth={1.5} className="labs-viz__line-a" />
            : <rect key={i} x={x} y={y} width={s} height={s} rx={1.5} className={c === "tp" ? "labs-viz__a labs-viz__bar" : c === "fp" ? "labs-viz__b labs-viz__bar" : "fill-border"} />;
        })}
      </svg>
      <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4" aria-live="polite">
        <li className="flex items-center gap-2"><span className="labs-viz__a inline-block size-3 rounded-sm" style={{ background: "var(--viz)" }} aria-hidden="true" /><span><b className="tabular-nums">{tp}</b> flagged, sick</span></li>
        <li className="flex items-center gap-2"><span className="labs-viz__b inline-block size-3 rounded-sm" style={{ background: "var(--viz)" }} aria-hidden="true" /><span><b className="tabular-nums">{fp}</b> flagged, healthy</span></li>
        <li className="flex items-center gap-2"><span className="inline-block size-3 rounded-sm border-[1.5px] border-[var(--viz-a)]" aria-hidden="true" /><span><b className="tabular-nums">{fn}</b> missed</span></li>
        <li className="flex items-center gap-2"><span className="inline-block size-3 rounded-sm bg-border" aria-hidden="true" /><span><b className="tabular-nums">{tn}</b> cleared</span></li>
      </ul>
      <p className="text-base text-foreground">
        Of the <b className="tabular-nums">{tp + fp}</b> people flagged, <b className="tabular-nums">{Math.round(ppv * 100)}%</b> really have the disease.
        {ppv < 0.5 ? " Most flags are false alarms, which is why a specialist checks every one." : " Some flags are still false alarms, so a specialist checks every one."}
      </p>
      <p className="text-xs text-muted-foreground">Math: flagged and sick = sick × 87.2%; cleared = healthy × 90.7%. Rounded to whole people.</p>
    </div>
  );
}
