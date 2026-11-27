/**
 * E3 "Replay the question": pick a support-desk design and watch Moffatt's question go
 * through it, beat by beat. Beats that differ from what really happened are marked,
 * and every beat says whether it comes from the decision or is imagined. After all four
 * designs are replayed, a side-by-side table shows what each one put on the screen.
 * Judge-shaped: nothing is graded or saved, and no design is marked as the answer.
 */
import { useId, useState } from "react";
import { BEATS, DESIGNS, changedBeats, type Design } from "../../figures/e3-replay";

export function E3Replay({ sourceHref }: { sourceHref: string }) {
  const id = useId();
  const [current, setCurrent] = useState<Design["id"]>("link");
  const [seen, setSeen] = useState<ReadonlySet<Design["id"]>>(() => new Set(["link"]));
  const design = DESIGNS.find((d) => d.id === current)!;
  const changed = new Set(changedBeats(design));

  const pick = (next: Design["id"]) => {
    setCurrent(next);
    setSeen((s) => new Set([...s, next]));
  };

  return (
    <div className="replay">
      <div className="replay__designs" role="group" aria-label="Support-desk design">
        {DESIGNS.map((d, i) => (
          <button key={d.id} type="button" className="replay__design" aria-pressed={current === d.id} aria-controls={`${id}-run`} onClick={() => pick(d.id)}>
            <span className="replay__n mono">{i + 1}</span>
            <span className="replay__name">{d.name}</span>
            {d.real && <span className="replay__real">What happened</span>}
          </button>
        ))}
      </div>

      <section className="replay__run" id={`${id}-run`} aria-labelledby={`${id}-title`}>
        <h3 id={`${id}-title`} className="replay__title">{design.name}</h3>
        <p className="replay__change"><strong>What's different:</strong> {design.change}</p>
        <ol className="replay__beats">
          {BEATS.map((beat) => {
            const b = design.beats[beat.key];
            const isChanged = changed.has(beat.key);
            return (
              <li key={beat.key} className="replay__beat" data-changed={isChanged || undefined}>
                <p className="replay__beat-label">
                  {beat.label}
                  {isChanged && <span className="replay__flag">differs</span>}
                </p>
                <p className="replay__beat-text">{b.text}</p>
                <p className="replay__beat-src">
                  {b.paras.length > 0
                    ? <>From the decision, <a href={sourceHref}>{b.paras.length === 1 ? "para." : "paras."} {b.paras.join(", ")}</a></>
                    : "Imagined for this replay"}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      <p className="replay__count" aria-live="polite">
        <span className="visually-hidden">Showing “{design.name}.” This replay changes {changed.size} of {BEATS.length} beats. </span>
        {seen.size < DESIGNS.length
          ? `Replayed ${seen.size} of ${DESIGNS.length} designs. Replay the rest to compare them side by side.`
          : `Replayed all ${DESIGNS.length} designs.`}
      </p>

      {seen.size === DESIGNS.length && (
        <div className="replay__compare">
          {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- Keyboard users need to scroll wide tables. */}
          <div className="replay__table-scroll" role="region" aria-labelledby={`${id}-comparison`} tabIndex={0}>
            <table>
              <caption id={`${id}-comparison`}>What each design put in front of Moffatt</caption>
              <thead>
                <tr>
                  <th scope="col">Design</th>
                  <th scope="col">Wrong 90-day instruction on screen?</th>
                  <th scope="col">Who answers the fare question</th>
                </tr>
              </thead>
              <tbody>
                {DESIGNS.map((d) => (
                  <tr key={d.id}>
                    <th scope="row">{d.name}{d.real && <span className="replay__real">What happened</span>}</th>
                    <td>{d.wrongInstructionShown ? "Yes" : "No"}</td>
                    <td>{d.answeredBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="replay__so">The table shows what each design changes on the screen, not which one is right. Which safeguard you&apos;d require is your second ruling.</p>
        </div>
      )}
    </div>
  );
}
