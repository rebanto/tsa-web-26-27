import { useState } from "react";
import { HELD_BACK_HEADLINES, SHIFTS, percent, report, scoreShift, type Shift } from "./f38-robustness";

const REPORTS = Object.fromEntries(SHIFTS.map((s) => [s.id, report(s.id)])) as Record<Shift, ReturnType<typeof report>>;
const EXAMPLES = ["tc2", "tn1"];

export function F38Robustness() {
  const [shift, setShift] = useState<Shift>("none");
  const [tried, setTried] = useState(false);
  const r = REPORTS[shift];
  const info = SHIFTS.find((s) => s.id === shift)!;
  const examples = scoreShift(shift).filter((s) => EXAMPLES.includes(s.id));

  return (
    <div className="sl-demo">
      <fieldset className="segmented">
        <legend>Style change for all {HELD_BACK_HEADLINES.length} held-back headlines</legend>
        {SHIFTS.map((s) => (
          <label key={s.id}><input type="radio" name="f38-shift" checked={shift === s.id} onChange={() => { setShift(s.id); if (s.id !== "none") setTried(true); }} /><span>{s.name}</span></label>
        ))}
      </fieldset>
      <p className="sl-note">{info.detail} Whether each headline is clickbait doesn’t change.</p>
      <ul className="sl-plan">
        {examples.map((e) => (
          <li key={e.id}>“{e.text}” <span className="sl-note">({e.label ? "clickbait" : "normal"}, filter says {e.flagged ? "clickbait" : "normal"})</span></li>
        ))}
      </ul>
      <div className="sl-readout" role="status">
        <p>Right: <strong className="sl-big">{percent(r)}%</strong> ({r.right} of {r.total})</p>
        <p>False alarms (normal flagged): <strong>{r.falseAlarms}</strong> · Misses (clickbait let through): <strong>{r.misses}</strong></p>
      </div>
      {tried && <table className="sl-table">
        <caption>Every style change</caption>
        <thead><tr><th scope="col">Change</th><th scope="col" className="num">Right</th><th scope="col" className="num">False alarms</th><th scope="col" className="num">Misses</th></tr></thead>
        <tbody>
          {SHIFTS.map((s) => (
            <tr key={s.id} data-current={s.id === shift || undefined}>
              <th scope="row">{s.name}</th>
              <td className="num">{percent(REPORTS[s.id])}%</td>
              <td className="num">{REPORTS[s.id].falseAlarms}</td>
              <td className="num">{REPORTS[s.id].misses}</td>
            </tr>
          ))}
        </tbody>
      </table>}
    </div>
  );
}
