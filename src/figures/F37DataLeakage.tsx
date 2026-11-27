import { useMemo, useState } from "react";
import { HELD_BACK, LATE_SHARE, leakReport, onCheckoutDay } from "./f37-data-leakage";

/** The first three late and first two on-time held-back loans, in file order. */
const SAMPLE = HELD_BACK.filter((loan, i) =>
  HELD_BACK.slice(0, i).filter((l) => l.late === loan.late).length < (loan.late ? 3 : 2));

export function F37DataLeakage() {
  const [useFee, setUseFee] = useState(false);
  const [checkoutDay, setCheckoutDay] = useState(false);
  const reports = useMemo(() => ({ honest: leakReport(false), leaky: leakReport(true) }), []);
  const current = useFee ? reports.leaky : reports.honest;
  const rows = checkoutDay ? SAMPLE.map(onCheckoutDay) : SAMPLE;

  return (
    <div className="sl-demo">
      <p className="sl-note">Made-up library records. The model predicts, on checkout day, whether the books will come back late.</p>
      <table className="sl-table">
        <caption>Five held-back records {checkoutDay ? "as they look on checkout day" : "as stored in the file"}</caption>
        <thead>
          <tr>
            <th scope="col" className="num">Past late</th>
            <th scope="col" className="num">Books</th>
            <th scope="col" className="num">Late fee</th>
            <th scope="col">Returned</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((loan, i) => (
            <tr key={i}>
              <td className="num">{loan.pastLate}</td>
              <td className="num">{loan.books}</td>
              <td className="num">{checkoutDay ? "not yet" : loan.fee ? "yes" : "no"}</td>
              <td>{checkoutDay ? "?" : loan.late ? "late" : "on time"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="sl-controls">
        <label className="toggle">
          <input type="checkbox" role="switch" checked={useFee} onChange={(event) => setUseFee(event.target.checked)} />
          <span>Train with the “late fee charged” column</span>
        </label>
        <label className="toggle">
          <input type="checkbox" role="switch" checked={checkoutDay} onChange={(event) => setCheckoutDay(event.target.checked)} />
          <span>Show the records as they look on checkout day</span>
        </label>
      </div>
      <div className="sl-readout" role="status">
        <p>Score on held-back records from the file: <strong className="sl-big">{current.testScore}%</strong></p>
        {checkoutDay && <p>Score on the same records using only checkout-day information: <strong className="sl-big">{current.checkoutScore}%</strong></p>}
        <p className="sl-note">{LATE_SHARE}% of these held-back loans came back late, so guessing “late” every time would score {LATE_SHARE}%.</p>
      </div>
    </div>
  );
}
