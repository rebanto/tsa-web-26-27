/**
 * E5 "Program the car": five paired dilemmas in the style of MIT's Moral Machine. The
 * learner writes a car's rule one choice at a time, then sees it beside the published
 * global results (Awad et al., 2018) and where countries and an official rule disagreed.
 * A judgment, never graded and never saved: the point is that any score or rule about
 * people encodes somebody's choice, which is what the COMPAS desk below is about.
 */
import { useId, useRef, useState } from "react";
import { agreement, DILEMMAS, STUDY, type Side } from "./e5-moral-machine";

export function MoralPairs({ sourceHref }: { sourceHref: string }) {
  const id = useId();
  const [picks, setPicks] = useState<Partial<Record<string, Side>>>({});
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const done = index >= DILEMMAS.length;
  const dilemma = DILEMMAS[Math.min(index, DILEMMAS.length - 1)]!;
  const { agree, answered } = agreement(picks);

  const choose = (side: Side) => {
    setPicks((p) => ({ ...p, [dilemma.id]: side }));
    setIndex((i) => i + 1);
    window.requestAnimationFrame(() => heading.current?.focus({ preventScroll: false }));
  };

  return (
    <div className="moral">
      <ol className="moral__meter" aria-label="Dilemmas">
        {DILEMMAS.map((d, i) => (
          <li key={d.id} data-state={picks[d.id] ? "done" : i === index ? "now" : undefined}>
            <span className="visually-hidden">{d.factor}: {picks[d.id] ? "chosen" : i === index ? "current" : "not yet"}</span>
          </li>
        ))}
      </ol>

      {!done ? (
        <fieldset className="moral__pair" key={dilemma.id}>
          <legend className="moral__legend">
            <span className="moral__count mono">Dilemma {index + 1} of {DILEMMAS.length}</span>
            <span ref={heading} tabIndex={-1} className="moral__q">The brakes fail. Who should your car spare?</span>
          </legend>
          <div className="moral__options">
            {(["a", "b"] as const).map((side) => (
              <button key={side} type="button" className="moral__option" onClick={() => choose(side)}>
                <span className="moral__spare">{dilemma[side].spare}</span>
                <span className="moral__detail">{dilemma[side].detail}</span>
              </button>
            ))}
          </div>
          {index > 0 && (
            <button type="button" className="moral__back" onClick={() => setIndex(index - 1)}>Back to dilemma {index}</button>
          )}
        </fieldset>
      ) : (
        <div className="moral__result">
          <h3 ref={heading} tabIndex={-1} className="moral__result-title">Your car&apos;s rule</h3>
          <ol className="moral__rule">
            {DILEMMAS.map((d) => picks[d.id] && <li key={d.id}>{d.rule[picks[d.id]!]}</li>)}
          </ol>

          <h4 className="moral__sub">Beside {STUDY.decisions} decisions</h4>
          <p className="moral__note">
            MIT&apos;s Moral Machine collected {STUDY.decisions} decisions like these from {STUDY.places} countries and territories.
            You matched the study&apos;s global direction on {agree} of {answered}. Neither is a right answer.
          </p>
          <ul className="moral__compare">
            {DILEMMAS.map((d) => {
              const mine = picks[d.id];
              return (
                <li key={d.id} data-match={mine === d.crowd || undefined}>
                  <p className="moral__factor">{d.factor} <span className="moral__strength" data-strength={d.strength}>{d.strength === "strongest" ? "one of the 3 strongest" : d.strength}</span></p>
                  <p className="moral__line">
                    <span className="moral__who">You</span> {mine ? d[mine].spare.replace(/^Spare/, "spared") : "skipped"}
                    <span className="moral__who">Study</span> {d[d.crowd].spare.replace(/^Spare/, "leaned to spare")}
                  </p>
                  <p className="moral__finding">{d.finding}</p>
                </li>
              );
            })}
          </ul>

          <h4 className="moral__sub">Where people and rules split</h4>
          <p className="moral__note">{STUDY.clusterIntro}</p>
          <ul className="moral__splits">
            {STUDY.clusters.map((c) => <li key={c}>{c}</li>)}
            <li>{STUDY.rule9}</li>
          </ul>
          <p className="moral__note">{STUDY.caveat} <a href={sourceHref}>Awad et al., 2018</a></p>
          <p className="moral__so"><strong>So:</strong> a machine that decides about people runs on someone&apos;s rule, and people disagree about the rule. The risk score below has the same problem with numbers instead of crashes: two groups picked two different meanings of &ldquo;fair.&rdquo;</p>
          <button type="button" className="button" onClick={() => { setPicks({}); setIndex(0); }} aria-describedby={`${id}-reset`}>Start over</button>
          <span id={`${id}-reset`} className="visually-hidden">Clears your five choices. Nothing was saved.</span>
        </div>
      )}
    </div>
  );
}
