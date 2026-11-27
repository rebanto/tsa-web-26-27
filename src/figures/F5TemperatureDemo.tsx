/**
 * F5 figure 4.5: a temperature slider over recorded next-token distributions.
 * Rendered inside a ProvenanceCard by F5Temperature.astro, once per recording.
 * The slider snaps to the recorded temperatures; every bar and percentage is a
 * recorded number, including the remainder for all other tokens.
 */
import { useId, useSyncExternalStore } from "react";
import { usePrediction } from "../components/lesson/PredictChoice";
import { showTemperature, temperatureStore, type TemperatureView } from "./f5-temperature";
import { percent, showToken } from "./NextTokenFanFormat";

export interface F5TemperatureDemoProps extends TemperatureView {
  lessonId: string;
}

export function F5TemperatureDemo({ candidates, rows, lessonId }: F5TemperatureDemoProps) {
  const id = useId();
  const prediction = usePrediction(lessonId);
  const index = useSyncExternalStore(temperatureStore.subscribe, temperatureStore.get, () => 0);
  const row = rows[Math.min(index, rows.length - 1)]!;
  const locked = prediction === null;

  return (
    <div className="temp" data-locked={locked || undefined}>
      <div className="temp__control">
        <label className="temp__label" htmlFor={`${id}-t`}>
          Temperature <span className="temp__value mono">{showTemperature(row.temperature)}</span>
        </label>
        <input
          id={`${id}-t`}
          className="temp__range"
          type="range"
          min={0}
          max={rows.length - 1}
          step={1}
          value={index}
          disabled={locked}
          aria-valuetext={`Temperature ${showTemperature(row.temperature)}`}
          onChange={(e) => temperatureStore.set(Number(e.target.value))}
        />
        <ol className="temp__ticks mono" aria-hidden="true">
          {rows.map((r, i) => (
            <li key={r.temperature} data-current={i === index || undefined}>{showTemperature(r.temperature)}</li>
          ))}
        </ol>
        {locked && <a className="button temp__predict" href="#step-predict-title">Make a prediction to unlock the slider</a>}
      </div>

      <p className="temp__status" aria-live="polite">
        At {showTemperature(row.temperature)}, <span className="mono">{showToken(candidates[0]!)}</span> has{" "}
        <strong>{percent(row.p[0]!)}</strong>. All other tokens share{" "}
        <strong>{percent(row.rest)}</strong>.
      </p>

      <div className="fan__recording">
        <p className="fan__label" id={`${id}-caption`}>
          Chance of each first token at temperature {showTemperature(row.temperature)} (top {candidates.length}, then the rest)
        </p>
        {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- Keyboard users need to scroll the chart axis and bars together. */}
        <div className="temp__chart" role="region" aria-labelledby={`${id}-caption`} tabIndex={0}>
          <div className="fan__axis" aria-hidden="true">
            <span />
            <span className="fan__ticks"><span>0%</span><span>50%</span><span>100%</span></span>
            <span />
          </div>
          <ul className="fan__bars" aria-labelledby={`${id}-caption`}>
            {candidates.map((token, i) => (
              <li key={token} className="fan__bar">
                <span className="fan__token mono">{showToken(token)}</span>
                <span className="fan__track" aria-hidden="true">
                  <span className="fan__fill" style={{ width: `${row.p[i]! * 100}%` }} />
                </span>
                <span className="fan__p mono">{percent(row.p[i]!)}</span>
              </li>
            ))}
            <li className="fan__bar fan__bar--rest">
              <span className="fan__token">All other tokens</span>
              <span className="fan__track" aria-hidden="true">
                <span className="fan__fill" style={{ width: `${row.rest * 100}%` }} />
              </span>
              <span className="fan__p mono">{percent(row.rest)}</span>
            </li>
          </ul>
        </div>
        {candidates.some((token) => token.startsWith(" ")) && <p className="fan__note">␣ marks a space.</p>}
      </div>
    </div>
  );
}
