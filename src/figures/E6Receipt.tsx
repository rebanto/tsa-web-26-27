// cspell:ignore Luccioni Jernite Strubell Delavande Pierrard Elsworth AnimateDiff gridline gridlines
/**
 * E6 figure 4.16: the energy and privacy receipt, printed as one long receipt:
 * published energy estimates on one log scale, and what four account types
 * keep. Nothing is computed beyond a unit change (see e6-receipt-data.ts).
 * Built at 360px first: one column, radio groups for every choice (keyboard:
 * arrow keys), marks hidden from screen readers because each value is also
 * printed as text. Every line renders without JavaScript.
 */
import { useId, useState } from "react";
import {
  ENERGY_LINES,
  PRIVACY,
  SCALE_TICKS,
  SOURCE_PAGES,
  TASKS,
  TOPIC_LABEL,
  formatDate,
  formatWh,
  scalePct,
  type Account,
  type EnergyLine,
  type Task,
} from "./e6-receipt-data";
import "../styles/receipt.css";

const ACCOUNTS: { id: Account; label: string }[] = [
  { id: "personal", label: "Personal account" },
  { id: "school", label: "School account" },
];
const BY_LABEL: Record<EnergyLine["by"], string> = {
  study: "Outside study",
  company: "Company’s own claim",
  reference: "For scale",
};
type Filter = Task | "all";

/** The whole receipt: energy lines, then what happens to a chat. */
export function E6Receipt() {
  return (
    <div className="receipt">
      <EnergyPart />
      <p className="receipt__tear" aria-hidden="true" />
      <DataPart />
    </div>
  );
}

function EnergyPart() {
  const name = useId();
  const [task, setTask] = useState<Filter>("all");
  return (
    <section className="receipt__part" aria-labelledby={`${name}-title`}>
      <h3 className="receipt__title" id={`${name}-title`}>Part 1 · Electricity per use</h3>
      <fieldset className="receipt__filter">
        <legend>Highlight</legend>
        {[{ id: "all" as const, label: "All" }, ...TASKS].map((t) => (
          <label key={t.id}>
            <input type="radio" name={`${name}-task`} value={t.id} checked={task === t.id} onChange={() => setTask(t.id)} />
            <span>{t.label}</span>
          </label>
        ))}
      </fieldset>
      <p className="receipt__cols mono" aria-hidden="true"><span>Item</span><span>Wh per use</span></p>
      <ol className="receipt__lines">
        {ENERGY_LINES.map((line) => (
          <EnergyRow key={line.id} line={line} current={task === "all" || line.task === task || line.task === "scale"} />
        ))}
      </ol>
      <div className="receipt__scale" aria-hidden="true">
        <span className="receipt__axis mono">
          {SCALE_TICKS.map((tick) => (
            <span key={tick} style={{ left: `${scalePct(tick)}%` }}>{formatWh(tick)}</span>
          ))}
        </span>
      </div>
      <p className="receipt__note">
        The bars share one logarithmic scale: each gridline is 10 times the one before, so a mark two gridlines to the right
        used about 100 times more. Open a line to read what it measured. Different hardware, data centers and methods give
        different numbers.
      </p>
    </section>
  );
}

function EnergyRow({ line, current }: { line: EnergyLine; current: boolean }) {
  const left = scalePct(line.low);
  const right = line.high === undefined ? left : scalePct(line.high);
  return (
    <li className="receipt__line" data-dim={!current || undefined} data-scale={line.task === "scale" || undefined}>
      <details className="receipt__item">
        <summary>
          <span className="receipt__name">{line.label}<span className="receipt__by">{BY_LABEL[line.by]}</span></span>
          <span className="receipt__leader" aria-hidden="true" />
          <span className="receipt__value mono">{line.value}</span>
        </summary>
        <p className="receipt__measured">{line.measured}</p>
        <p className="receipt__credit">{line.credit}</p>
      </details>
      <span className="receipt__track" aria-hidden="true">
        {SCALE_TICKS.map((tick) => (
          <span key={tick} className="receipt__grid" style={{ left: `${scalePct(tick)}%` }} />
        ))}
        {line.high !== undefined && <span className="receipt__range" style={{ left: `${left}%`, width: `${right - left}%` }} />}
        <span className="receipt__dot" style={{ left: `${left}%` }} />
        {line.high !== undefined && <span className="receipt__dot" style={{ left: `${right}%` }} />}
      </span>
    </li>
  );
}

function DataPart() {
  const name = useId();
  const [account, setAccount] = useState<Account>("personal");
  const cards = PRIVACY.filter((card) => card.account === account);
  return (
    <section className="receipt__part" aria-labelledby={`${name}-title`}>
      <h3 className="receipt__title" id={`${name}-title`}>Part 2 · What happens to a chat</h3>
      <fieldset className="receipt__filter">
        <legend>Signed in with</legend>
        {ACCOUNTS.map((a) => (
          <label key={a.id}>
            <input type="radio" name={`${name}-account`} value={a.id} checked={account === a.id} onChange={() => setAccount(a.id)} />
            <span>{a.label}</span>
          </label>
        ))}
      </fieldset>
      <p className="receipt__lead">What each company’s own pages say, and nothing more. Your school’s settings decide some of it, so ask what it chose.</p>
      {cards.map((card, index) => {
        const pages = [...new Set(card.lines.map((line) => line.sourceId))];
        return (
          <section key={card.plan} className="receipt__card" aria-labelledby={`${name}-card-${index}`}>
            <h4 className="receipt__plan" id={`${name}-card-${index}`}>
              {card.provider} <span className="receipt__plan-name">{card.plan}</span>
            </h4>
            <dl className="receipt__facts">
              {card.lines.map((line) => (
                <div key={line.topic} className="receipt__fact" data-unknown={line.unknown || undefined}>
                  <dt>{TOPIC_LABEL[line.topic]}</dt>
                  <dd>{line.text}</dd>
                </div>
              ))}
            </dl>
            <p className="receipt__credit">
              Checked <time dateTime={card.checkedOn}>{formatDate(card.checkedOn)}</time>. Read the policy yourself:
            </p>
            <ul className="receipt__pages">
              {pages.map((id) => (
                <li key={id}>
                  <a href={SOURCE_PAGES[id]!.url}>{SOURCE_PAGES[id]!.title} →</a>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <p className="receipt__note">Policies change. Open the page and check its date before you rely on a line.</p>
    </section>
  );
}
