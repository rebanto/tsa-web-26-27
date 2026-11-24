// cspell:ignore Luccioni Jernite Strubell Delavande Pierrard Elsworth AnimateDiff gridline gridlines
/**
 * E6 figure 4.16: the energy and privacy receipt. Two parts, one at a time:
 * published energy estimates on one log scale, and what four account types
 * keep. Nothing is computed beyond a unit change (see e6-receipt-data.ts).
 * Built at 360px first: one column, radio groups for every choice (keyboard:
 * arrow keys), marks hidden from screen readers because each value is also
 * printed as text. The worked state (text answer, personal account) renders
 * without JavaScript.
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

type Part = "energy" | "data";
const PARTS: { id: Part; label: string }[] = [
  { id: "energy", label: "1 · Energy" },
  { id: "data", label: "2 · Your data" },
];
const ACCOUNTS: { id: Account; label: string }[] = [
  { id: "personal", label: "Personal account" },
  { id: "school", label: "School account" },
];
const BY_LABEL: Record<EnergyLine["by"], string> = {
  study: "Outside study",
  company: "Company’s own claim",
  reference: "For scale",
};

export function E6Receipt() {
  const name = useId();
  const [part, setPart] = useState<Part>("energy");
  return (
    <div className="receipt">
      <fieldset className="segmented receipt__parts">
        <legend>Receipt part</legend>
        {PARTS.map((p) => (
          <label key={p.id}>
            <input type="radio" name={`${name}-part`} value={p.id} checked={part === p.id} onChange={() => setPart(p.id)} />
            <span>{p.label}</span>
          </label>
        ))}
      </fieldset>
      {part === "energy" ? <EnergyPart /> : <DataPart />}
    </div>
  );
}

function EnergyPart() {
  const name = useId();
  const [task, setTask] = useState<Task>("text");
  return (
    <section className="receipt__part" aria-labelledby={`${name}-title`}>
      <h3 className="receipt__title" id={`${name}-title`}>Electricity for one use, in watt-hours (Wh)</h3>
      <fieldset className="segmented receipt__tasks">
        <legend>Task</legend>
        {TASKS.map((t) => (
          <label key={t.id}>
            <input type="radio" name={`${name}-task`} value={t.id} checked={task === t.id} onChange={() => setTask(t.id)} />
            <span>{t.label}</span>
          </label>
        ))}
      </fieldset>
      <p className="receipt__lead">
        Each line is one published estimate. The task you picked is dark; the others stay faint so you can compare.
      </p>
      <ol className="receipt__lines">
        {ENERGY_LINES.map((line) => (
          <EnergyRow key={line.id} line={line} current={line.task === task} />
        ))}
        <li className="receipt__axis-row" aria-hidden="true">
          <span className="receipt__axis mono">
            {SCALE_TICKS.map((tick) => (
              <span key={tick} style={{ left: `${scalePct(tick)}%` }}>{formatWh(tick)}</span>
            ))}
          </span>
        </li>
      </ol>
      <p className="receipt__note">
        The scale is logarithmic: each gridline is 10 times the one before, so a line two gridlines to the right used about
        100 times more. Different hardware, data centers and methods give different numbers, so read what each line measured.
      </p>
    </section>
  );
}

function EnergyRow({ line, current }: { line: EnergyLine; current: boolean }) {
  const scale = line.task === "scale";
  const left = scalePct(line.low);
  const right = line.high === undefined ? left : scalePct(line.high);
  return (
    <li className="receipt__line" data-current={current || undefined} data-scale={scale || undefined}>
      <p className="receipt__label">
        <span className="receipt__name">{line.label}</span>
        <span className="receipt__by">{BY_LABEL[line.by]}</span>
      </p>
      <span className="receipt__track" aria-hidden="true">
        {SCALE_TICKS.map((tick) => (
          <span key={tick} className="receipt__grid" style={{ left: `${scalePct(tick)}%` }} />
        ))}
        {line.high !== undefined && (
          <span className="receipt__range" style={{ left: `${left}%`, width: `${right - left}%` }} />
        )}
        <span className="receipt__dot" style={{ left: `${left}%` }} />
        {line.high !== undefined && <span className="receipt__dot" style={{ left: `${right}%` }} />}
      </span>
      <p className="receipt__value mono">{line.value}</p>
      {(current || scale) && (
        <>
          <p className="receipt__measured">{line.measured}</p>
          <p className="receipt__credit">{line.credit}</p>
        </>
      )}
    </li>
  );
}

function DataPart() {
  const name = useId();
  const [account, setAccount] = useState<Account>("personal");
  const cards = PRIVACY.filter((card) => card.account === account);
  return (
    <section className="receipt__part" aria-labelledby={`${name}-title`}>
      <h3 className="receipt__title" id={`${name}-title`}>What happens to a chat</h3>
      <fieldset className="segmented receipt__accounts">
        <legend>Signed in with</legend>
        {ACCOUNTS.map((a) => (
          <label key={a.id}>
            <input type="radio" name={`${name}-account`} value={a.id} checked={account === a.id} onChange={() => setAccount(a.id)} />
            <span>{a.label}</span>
          </label>
        ))}
      </fieldset>
      <p className="receipt__lead">
        What each company’s own pages say, and nothing more. Your school’s settings decide some of it, so ask what it chose.
      </p>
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
              Checked on <time dateTime={card.checkedOn}>{formatDate(card.checkedOn)}</time>. Read the policy yourself:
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
