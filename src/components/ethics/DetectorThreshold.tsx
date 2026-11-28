/**
 * E1 "Move the threshold": a detector turns each text into a score and flags
 * every text above a cutoff. Twelve made-up scores (six human-written, six
 * model-written) overlap on purpose, the way the lesson's studies describe
 * real signals overlapping. Moving the cutoff trades false accusations
 * (human writing flagged) for missed model text. Real counting, made-up data;
 * nothing is scored or saved. Dispatches `syw:step-done` after the first move.
 */
import { useId, useRef, useState } from "react";

/** Made-up detector scores, 0–100. Not from any real detector. */
export const HUMAN_SCORES = [10, 24, 38, 50, 62, 74] as const;
export const MODEL_SCORES = [36, 52, 64, 76, 86, 97] as const;

export function countAbove(scores: readonly number[], cutoff: number): number {
  return scores.filter((score) => score > cutoff).length;
}

export function DetectorThreshold() {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const [cutoff, setCutoff] = useState(50);
  const falseFlags = countAbove(HUMAN_SCORES, cutoff);
  const caught = countAbove(MODEL_SCORES, cutoff);
  const missed = MODEL_SCORES.length - caught;
  const change = (value: number) => {
    setCutoff(value);
    if (!moved.current) {
      moved.current = true;
      root.current?.dispatchEvent(new CustomEvent("syw:step-done", { bubbles: true }));
    }
  };
  const row = (label: string, scores: readonly number[], kind: "human" | "model") => (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm font-semibold text-foreground">{label}</p>
      <div className="relative h-9 rounded-md bg-muted" aria-hidden="true">
        {scores.map((score) => {
          const flagged = score > cutoff;
          return (
            <span
              key={score}
              className={[
                "absolute top-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[0.7rem] font-bold transition-[background-color,color] duration-200",
                flagged
                  ? kind === "human"
                    ? "bg-bad-wash text-bad shadow-[inset_0_0_0_2px_var(--bad)]"
                    : "bg-section-wash text-section-ink shadow-[inset_0_0_0_2px_var(--section)]"
                  : "bg-card text-muted-foreground shadow-[inset_0_0_0_1.5px_var(--border-strong)]",
              ].join(" ")}
              style={{ left: `${4 + score * 0.92}%` }}
            >
              {kind === "human" ? "H" : "M"}
            </span>
          );
        })}
        <span className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: `${4 + cutoff * 0.92}%` }} />
      </div>
    </div>
  );
  return (
    <div ref={root} className="flex flex-col gap-4 rounded-2xl bg-card p-4 shadow-card sm:p-5" data-ui>
      <p className="text-sm text-muted-foreground">
        Made-up scores for 12 short texts. H = written by a person, M = written by a model. A higher score means the detector thinks the text is more likely AI.
      </p>
      {row("Written by people", HUMAN_SCORES, "human")}
      {row("Written by a model", MODEL_SCORES, "model")}
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-cut`} className="text-sm font-semibold text-foreground">
          Flag texts scoring above <span className="tabular-nums">{cutoff}</span>
        </label>
        <input
          id={`${id}-cut`}
          type="range"
          min={0}
          max={100}
          step={1}
          value={cutoff}
          onChange={(event) => change(Number(event.currentTarget.value))}
          className="h-11 w-full accent-[var(--primary)]"
        />
      </div>
      <dl className="grid grid-cols-2 gap-3" aria-live="polite">
        <div className="flex flex-col gap-0.5 rounded-lg bg-bad-wash p-3">
          <dt className="text-sm text-foreground">People wrongly flagged</dt>
          <dd className="font-display text-2xl font-bold tabular-nums text-foreground">
            {falseFlags} of {HUMAN_SCORES.length}
          </dd>
        </div>
        <div className="flex flex-col gap-0.5 rounded-lg bg-muted p-3">
          <dt className="text-sm text-foreground">Model texts missed</dt>
          <dd className="font-display text-2xl font-bold tabular-nums text-foreground">
            {missed} of {MODEL_SCORES.length}
          </dd>
        </div>
      </dl>
      <p className="text-sm text-foreground">
        {falseFlags === 0 && missed === 0
          ? "No cutoff gets here with these scores."
          : falseFlags === 0
            ? "No one is wrongly accused, but model texts slip through."
            : missed === 0
              ? "Every model text is caught, but people are accused of something they didn’t do."
              : "Some people are wrongly flagged and some model texts are missed. Because the scores overlap, no cutoff avoids both."}
      </p>
    </div>
  );
}
