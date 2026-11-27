// cspell:ignore COMPAS compas propublica Publica Dieterich erater Broward recidivated reoffend Kleinberg Mullainathan Raghavan Crossref fulltext NLLB outof petrov Chouldechova Northpointe Ramineni
/**
 * E5 figure 4.15: three case files, one at a time. Every number is a published
 * aggregate (src/figures/e5-bias-data.ts) or a count from F3's real tokenizer
 * fixture; nothing is simulated. Built at 360px first: one column, radio
 * groups for every choice (keyboard: arrow keys), bars hidden from screen
 * readers because each value is also printed as text.
 */
import { useId, useState } from "react";
import {
  COMPAS_COUNTS,
  COMPAS_VIEWS,
  ERATER_ARGUMENT_GAPS,
  GROUP_NAME,
  REARREST_RATE,
  formatGap,
  formatPct,
  type Group,
  type Side,
} from "./e5-bias-data";

export interface TokenCount {
  name: string;
  lang: string;
  tokens: number;
}

export interface E5BiasCasesDemoProps {
  /** From the F3 fixture, counted by cl100k_base at build time. */
  tokenCounts: TokenCount[];
  tokenLessonUrl?: string;
}

type CaseId = "risk" | "essay" | "tokens";
const CASES: { id: CaseId; label: string; detail: string }[] = [
  { id: "risk", label: "COMPAS risk scores", detail: "Broward County, Florida · two-year re-arrests" },
  { id: "essay", label: "e-rater essay scores", detail: "GRE argument essays · machine vs. human" },
  { id: "tokens", label: "Token counts", detail: "One sentence in four languages" },
];
const GROUPS: Group[] = ["black", "white"];
/** Where the "higher risk" line is drawn. Only these two cuts have published figures in our sources. */
type Cut = "medium" | "high";
/** ProPublica's figure when only "High" counts as higher risk: flagged among people with no new arrest. */
const HIGH_ONLY_NO_ARREST: Record<Group, number> = { black: 16, white: 5 };

export function E5BiasCasesDemo({ tokenCounts, tokenLessonUrl }: E5BiasCasesDemoProps) {
  const name = useId();
  const [open, setOpen] = useState<CaseId>("risk");

  return (
    <div className="bias explorer">
      <fieldset className="explorer__sets">
        <legend>Dataset</legend>
        {CASES.map((c, i) => (
          <label key={c.id} className="explorer__set">
            <input type="radio" name={`${name}-case`} value={c.id} checked={open === c.id} onChange={() => setOpen(c.id)} />
            <span className="explorer__set-n mono">0{i + 1}</span>
            <span className="explorer__set-text"><strong>{c.label}</strong><span>{c.detail}</span></span>
          </label>
        ))}
      </fieldset>

      <div className="explorer__panel">
        {open === "risk" && <RiskScores />}
        {open === "essay" && <EssayScores />}
        {open === "tokens" && <TokenCounts rows={tokenCounts} lessonUrl={tokenLessonUrl} />}
      </div>
    </div>
  );
}

function RiskScores() {
  const name = useId();
  const [side, setSide] = useState<Side>("propublica");
  const [cut, setCut] = useState<Cut>("medium");
  const view = COMPAS_VIEWS[side];
  const highOnly = cut === "high";

  return (
    <section className="bias__case" aria-labelledby={`${name}-title`}>
      <h3 className="bias__title" id={`${name}-title`}>COMPAS risk scores · Broward County, Florida</h3>
      <p className="bias__lead">
        Both teams used the same scores and looked for new arrests within two years. Arrest records measure who was
        arrested, and miss offenses that did not lead to an arrest.
      </p>

      <div className="explorer__controls">
        <fieldset className="segmented bias__sides">
          <legend>Fairness test</legend>
          {(Object.keys(COMPAS_VIEWS) as Side[]).map((s) => (
            <label key={s}>
              <input type="radio" name={`${name}-side`} value={s} checked={side === s} onChange={() => setSide(s)} />
              <span>{COMPAS_VIEWS[s].name}'s count</span>
            </label>
          ))}
        </fieldset>
        <div className="explorer__cut">
          <label htmlFor={`${name}-cut`}>Count as "higher risk"</label>
          <input
            id={`${name}-cut`}
            type="range"
            min={0}
            max={1}
            step={1}
            value={highOnly ? 1 : 0}
            aria-valuetext={highOnly ? "High label only" : "Medium or High label"}
            onChange={(event) => setCut(event.target.value === "1" ? "high" : "medium")}
          />
          <span className="explorer__cut-labels" aria-hidden="true"><span>Medium or High</span><span>High only</span></span>
        </div>
      </div>

      {highOnly ? (
        <div className="bias__question">
          <p className="bias__q">
            <strong>Labeled "High", no new arrest</strong> <span className="bias__outof">out of everyone with no new arrest</span>
          </p>
          {side === "propublica" ? (
            <ul className="bias__bars">
              {GROUPS.map((g) => (
                <li key={g} className="bias__bar">
                  <span className="bias__name">{GROUP_NAME[g]}</span>
                  <span className="bias__track" aria-hidden="true"><span className="bias__fill" style={{ width: `${HIGH_ONLY_NO_ARREST[g]}%` }} /></span>
                  <span className="bias__value mono">{HIGH_ONLY_NO_ARREST[g]}%</span>
                </li>
              ))}
              <Axis labels={["0%", "100%"]} />
            </ul>
          ) : (
            <p className="explorer__missing">The figures we use from Northpointe don't show this cutoff. Switch to ProPublica's count.</p>
          )}
          <p className="bias__note">
            Moving the line up flags fewer people in both groups. ProPublica still found a gap. Only this one rate is
            published for this cut in our sources, so the full tables below stay on "Medium or High".
          </p>
        </div>
      ) : view.questions.map((q, index) => (
        <div key={q.label} className="bias__question">
          <p className="bias__q">
            <strong>{q.label}</strong> <span className="bias__outof">{q.outOf}</span>
          </p>
          <ul className="bias__bars">
            {GROUPS.map((g) => {
              const { survived, recidivated } = COMPAS_COUNTS[g];
              const outcomes = index === 0 ? survived : recidivated;
              const rating = index === 0 ? "high" : "low";
              const total = view.divides === "rows"
                ? outcomes.low + outcomes.high
                : survived[rating] + recidivated[rating];
              return (
                <li key={g} className="bias__bar">
                  <span className="bias__name">
                    {GROUP_NAME[g]} <span className="bias__n mono">n = {total.toLocaleString("en-US")}</span>
                  </span>
                  <span className="bias__track" aria-hidden="true">
                    <span className="bias__fill" style={{ width: `${q.pct[g]}%` }} />
                  </span>
                  <span className="bias__value mono">{formatPct(q.pct[g], q.decimals)}</span>
                </li>
              );
            })}
            <Axis labels={["0%", "100%"]} />
          </ul>
        </div>
      ))}

      <div className="bias__tables">
        {GROUPS.map((g) => (
          <CountTable key={g} group={g} divides={view.divides} side={view.name} />
        ))}
      </div>
      <p className="bias__note">
        Tables count "Medium or High" as higher risk. The shaded {view.divides === "rows" ? "row" : "column"} gives {view.name}'s
        total for the first comparison. The outline marks the count both sides divide by their own total.
      </p>

      <p className="bias__base">
        Re-arrested within two years: <strong>{Math.round(REARREST_RATE.black * 100)}%</strong> of Black defendants,{" "}
        <strong>{Math.round(REARREST_RATE.white * 100)}%</strong> of white defendants.
      </p>
      <p className="bias__credit">
        Counts: ProPublica, “How We Analyzed the COMPAS Recidivism Algorithm” (2016). Percentages:{" "}
        {side === "propublica" ? "ProPublica, “Machine Bias” (2016)" : "Dieterich, Mendoza and Brennan, Northpointe (2016)"}.
        Re-arrest rates: Chouldechova (2017). The formula inside COMPAS is not public.
      </p>
    </section>
  );
}

/** The scale under a bar chart, in the same grid as the bars so it lines up at every width. */
function Axis({ labels }: { labels: string[] }) {
  return (
    <li className="bias__bar bias__axis-row" aria-hidden="true">
      <span />
      <span className="bias__axis mono">
        {labels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </span>
      <span />
    </li>
  );
}

function CountTable({ group, divides, side }: { group: Group; divides: "rows" | "columns"; side: string }) {
  const c = COMPAS_COUNTS[group];
  const shadeRow = divides === "rows";
  const counted = <span className="visually-hidden"> (in {side}'s count)</span>;
  return (
    // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- Keyboard users need to scroll wide tables.
    <div className="bias__table-scroll" role="region" aria-label={`${GROUP_NAME[group]} risk counts`} tabIndex={0}>
      <table className="bias__table">
        <caption>{GROUP_NAME[group]}</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">Labeled lower risk</th>
            <th scope="col" data-shade={!shadeRow || undefined}>Labeled higher risk</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" data-shade={shadeRow || undefined}>No new arrest</th>
            <td className="mono" data-shade={shadeRow || undefined}>{c.survived.low.toLocaleString("en-US")}{shadeRow && counted}</td>
            <td className="mono" data-shade="" data-both="">
              {c.survived.high.toLocaleString("en-US")}<span className="visually-hidden"> (in both sides' counts)</span>
            </td>
          </tr>
          <tr>
            <th scope="row">Arrested again</th>
            <td className="mono">{c.recidivated.low.toLocaleString("en-US")}</td>
            <td className="mono" data-shade={!shadeRow || undefined}>{c.recidivated.high.toLocaleString("en-US")}{!shadeRow && counted}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function EssayScores() {
  const name = useId();
  const max = 0.5;
  return (
    <section className="bias__case" aria-labelledby={`${name}-title`}>
      <h3 className="bias__title" id={`${name}-title`}>e-rater essay scores · GRE argument essays</h3>
      <p className="bias__lead">
        ETS trained e-rater to predict the scores human raters gave. Each bar is e-rater's average minus the human
        average, on the 6-point scale. Right of the line: the machine scored higher.
      </p>
      <ul className="bias__bars bias__bars--gap">
        {ERATER_ARGUMENT_GAPS.map((row) => (
          <li key={row.group} className="bias__bar bias__bar--gap">
            <span className="bias__name">
              {row.group} <span className="bias__n mono">n = {row.n.toLocaleString("en-US")}</span>
            </span>
            <span className="bias__track bias__track--gap" aria-hidden="true">
              <span
                className="bias__fill"
                data-dir={row.gap >= 0 ? "up" : "down"}
                style={{ width: `${(Math.abs(row.gap) / max) * 50}%` }}
              />
            </span>
            <span className="bias__value mono">
              {formatGap(row.gap)}
              <span className="visually-hidden"> (e-rater {row.erater.toFixed(2)}, human {row.human.toFixed(2)})</span>
            </span>
          </li>
        ))}
        <Axis labels={["−0.5", "0", "+0.5"]} />
      </ul>
      <p className="bias__note">
        These averages come from the version of the GRE where a large gap between e-rater and a human score triggered
        another human review.
      </p>
      <p className="bias__credit">Ramineni and Williamson, ETS Research Report RR-18-12 (2018), Table 6. Models built on 2009–2010 essays.</p>
    </section>
  );
}

function TokenCounts({ rows, lessonUrl }: { rows: TokenCount[]; lessonUrl?: string }) {
  const name = useId();
  const max = Math.max(...rows.map((r) => r.tokens));
  return (
    <section className="bias__case" aria-labelledby={`${name}-title`}>
      <h3 className="bias__title" id={`${name}-title`}>Token counts · one sentence, four languages</h3>
      <p className="bias__lead">
        Four translations of a sentence about a floating needle, split by the cl100k_base tokenizer. More tokens use more of a
        model's context window and cost more where a service charges per token.
      </p>
      <ul className="bias__bars">
        {rows.map((row) => (
          <li key={row.name} className="bias__bar">
            <span className="bias__name">{row.name}</span>
            <span className="bias__track" aria-hidden="true">
              <span className="bias__fill" style={{ width: `${(row.tokens / max) * 100}%` }} />
            </span>
            <span className="bias__value mono">
              {row.tokens}
              <span className="visually-hidden"> tokens</span>
            </span>
          </li>
        ))}
        <Axis labels={["0", `${max} tokens`]} />
      </ul>
      <p className="bias__credit">
        FLORES-200 dev set, sentence 352, NLLB Team (2022), CC BY-SA 4.0. Counted with the same tokenizer as Fundamentals lesson 3.
      </p>
      {lessonUrl && <a className="bias__link" href={lessonUrl}>Try the tokenizer in lesson 3 →</a>}
    </section>
  );
}
