/**
 * E1 "Evidence locker": sort six kinds of evidence into three bins, read what each can
 * and can't show, then add a new detail about the (made-up) student and sort again.
 * Judge-shaped: no bin is marked right, nothing is scored or saved. The only factual
 * claims (about detectors) link to their studies.
 */
import { useId, useRef, useState } from "react";
import { LOCKER_BINS, LOCKER_CARDS, LOCKER_STUDENT, LOCKER_TWIST, TWISTED, movedCards, type BinId } from "../../figures/e1-locker";

export interface LockerCite {
  cite: string;
  href: string;
}

type Sort = Partial<Record<string, BinId>>;

export function E1Locker({ cites }: { cites: Record<string, LockerCite> }) {
  const id = useId();
  const [sort, setSort] = useState<Sort>({});
  const [firstSort, setFirstSort] = useState<Sort | null>(null);
  const twisted = firstSort !== null;
  const sorted = LOCKER_CARDS.filter((c) => sort[c.id]).length;
  const allSorted = sorted === LOCKER_CARDS.length;
  const moved = firstSort ? movedCards(firstSort, sort) : [];
  const twistRef = useRef<HTMLDivElement>(null);
  const firstBinRef = useRef<HTMLButtonElement>(null);
  const addTwist = () => {
    setFirstSort(sort);
    window.requestAnimationFrame(() => twistRef.current?.focus());
  };

  return (
    <div className="locker">
      <p className="locker__student">{LOCKER_STUDENT}</p>

      {twisted && (
        <div className="locker__twist" role="note" aria-label="New detail" tabIndex={-1} ref={twistRef}>
          <p className="locker__twist-text"><strong>{LOCKER_TWIST}</strong></p>
          <p>{TWISTED.length} cards changed, marked <em>new detail</em>. Move any card you&apos;d now put somewhere else.</p>
          <p className="locker__status" aria-live="polite">
            {moved.length === 0
              ? "You haven't moved any cards since the new detail."
              : `You moved ${moved.length} ${moved.length === 1 ? "card" : "cards"}: ${moved.map((m) => LOCKER_CARDS.find((c) => c.id === m)!.title.toLowerCase()).join(", ")}.`}
          </p>
          <button type="button" className="button" onClick={() => {
            setSort({});
            setFirstSort(null);
            firstBinRef.current?.focus();
          }}>Start over</button>
        </div>
      )}

      <ol className="locker__cards">
        {LOCKER_CARDS.map((card) => {
          const bin = sort[card.id];
          const changed = twisted ? card.twist : undefined;
          return (
            <li key={card.id} className="locker__card" data-changed={Boolean(changed) || undefined}>
              <fieldset className="locker__set">
                <legend className="locker__title">
                  {card.title}
                  {changed && <span className="locker__flag">new detail</span>}
                </legend>
                <p className="locker__detail">{changed?.detail ?? card.detail}</p>
                <div className="locker__bins">
                  {LOCKER_BINS.map((b) => (
                    <button key={b.id} type="button" className="locker__bin" ref={card === LOCKER_CARDS[0] && b === LOCKER_BINS[0] ? firstBinRef : undefined} aria-pressed={bin === b.id} onClick={() => setSort((s) => ({ ...s, [card.id]: b.id }))}>
                      {b.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              {bin && (
                <dl className="locker__note">
                  <dt>Can show</dt>
                  <dd>{changed?.canShow ?? card.canShow}</dd>
                  <dt>Can&apos;t show</dt>
                  <dd>
                    {changed?.cantShow ?? card.cantShow.text}
                    {card.cantShow.sources?.map((sid) => cites[sid] && (
                      <span key={sid}> <a href={cites[sid]!.href}>{cites[sid]!.cite}</a></span>
                    ))}
                  </dd>
                </dl>
              )}
            </li>
          );
        })}
      </ol>

      <section className="locker__summary" aria-labelledby={`${id}-sum`}>
        <h3 id={`${id}-sum`}>{twisted ? "Your locker after the new detail" : "Your locker"}</h3>
        <p className="locker__status" aria-live="polite">
          {allSorted ? "All six sorted." : `${sorted} of ${LOCKER_CARDS.length} sorted.`} No bin is marked right: this is your call.
        </p>
        <div className="locker__shelves">
          {LOCKER_BINS.map((b) => {
            const cards = LOCKER_CARDS.filter((c) => sort[c.id] === b.id);
            return (
              <div key={b.id} className="locker__shelf">
                <p className="locker__shelf-label">{b.label} <span className="mono">({cards.length})</span></p>
                {cards.length > 0 ? (
                  <ul>{cards.map((c) => <li key={c.id} data-moved={moved.includes(c.id) || undefined}>{c.title}</li>)}</ul>
                ) : <p className="locker__empty">Nothing yet</p>}
              </div>
            );
          })}
        </div>
      </section>

      {allSorted && !twisted && (
        <div className="locker__twist-cta">
          <p>Now one thing about Sam changes. Does your sort still hold?</p>
          <button type="button" className="button" data-variant="primary" onClick={addTwist}>Add a new detail about Sam</button>
        </div>
      )}

    </div>
  );
}
