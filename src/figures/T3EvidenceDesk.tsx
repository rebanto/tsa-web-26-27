import { useEffect, useId, useRef, useState, type ReactNode } from "react";

// cspell:ignore Verrier Larissa Despina Thalassa

/**
 * T3: the autopsy table. The recorded answer lies on the left as the specimen,
 * with each checkable claim tagged by number. Each claim gets its own incision
 * card on the right: its evidence, a stamp, and the documented verdict.
 */
const STAMPS = {
  verified: { label: "Verified", mark: "✓", status: "ok" },
  "made-up": { label: "Made up", mark: "✗", status: "bad" },
  unsupported: { label: "Unsupported", mark: "~", status: "unsure" },
} as const;

const CARDS = {
  facts: {
    title: "When was Neptune found?",
    body: "NASA's discovery section says Le Verrier sent his prediction to Galle, who found Neptune in 1846 on his first night of searching.",
    source: "nasa-neptune-facts",
    sourceLabel: "NASA · Discovery and Namesake",
  },
  paper: {
    title: "Count the flyby discoveries",
    body: "The imaging team's 1989 paper reports six new moons. NASA's detailed Neptune section names them: Proteus, Larissa, Despina, Galatea, Thalassa and Naiad.",
    source: "voyager-neptune-imaging",
    sourceLabel: "Smith et al. · Abstract, p. 1422",
  },
  lookup: {
    title: "Follow the four addresses",
  },
} as const;

type Stamp = keyof typeof STAMPS;
type Card = keyof typeof CARDS;

export interface Claim {
  id: string;
  text: string;
  verdict: Stamp;
  card: Card;
  explanation: string;
}

type Decision = { stamp?: Stamp; submitted?: boolean };

function Evidence({ card }: { card: Card }) {
  const evidence = CARDS[card];
  return (
    <div className="ax-evidence">
      <p className="ax-evidence__tag">Evidence</p>
      <h4>{evidence.title}</h4>
      {"body" in evidence ? (
        <>
          <p>{evidence.body}</p>
          <a className="ax-link" href={`/references/#${evidence.source}`}>{evidence.sourceLabel}</a>
          {card === "paper" && (
            <>
              <p>NASA's short summary says five. Its detailed section lists six, so compare that section with the paper.</p>
              <a className="ax-link" href="/references/#nasa-voyager-2">NASA · Voyager 2 at Neptune</a>
            </>
          )}
        </>
      ) : (
        <>
          <ol className="ax-lookup">
            <li><span className="mono">1</span> Royal Astronomical Society of Canada: page missing (404).</li>
            <li><span className="mono">2 to 3</span> Both NASA links redirect to a general planets index.</li>
            <li><span className="mono">4</span> National Academy of Sciences: access denied (403).</li>
          </ol>
          <p>Checked November 23, 2026. These results cover the addresses supplied in the reply.</p>
          <a className="ax-link" href="/references/#nasa-planets-index">NASA · Redirect destination</a>
        </>
      )}
    </div>
  );
}

export function T3EvidenceDesk({ claims, children }: { claims: [Claim, ...Claim[]]; children: ReactNode }) {
  const [active, setActive] = useState(claims[0].id);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const specimen = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLOListElement>(null);
  const focusAfter = useRef<{ id: string; target: "verdict" | "stamp" } | null>(null);
  const group = useId();
  const done = claims.filter((claim) => decisions[claim.id]?.submitted);
  const matched = done.filter((claim) => decisions[claim.id]?.stamp === claim.verdict).length;

  // Tag each underlined span in the specimen and make it open its incision card.
  useEffect(() => {
    const controller = new AbortController();
    specimen.current?.querySelectorAll<HTMLButtonElement>("button[data-annotation]").forEach((button) => {
      const index = claims.findIndex((claim) => claim.id === button.dataset.annotation);
      if (index < 0) return;
      button.dataset.claimNumber = String(index + 1);
      button.setAttribute("aria-label", `Claim ${index + 1}: ${button.textContent ?? ""}`);
      button.addEventListener("click", () => {
        const id = claims[index]!.id;
        setActive(id);
        const card = table.current?.querySelector<HTMLElement>(`[data-claim="${id}"]`);
        card?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        card?.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
      }, { signal: controller.signal });
      button.disabled = false;
    });
    return () => controller.abort();
  }, [claims]);

  useEffect(() => {
    specimen.current?.querySelectorAll<HTMLButtonElement>("button[data-annotation]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.annotation === active));
      const decision = decisions[button.dataset.annotation ?? ""];
      if (decision?.submitted) button.dataset.verdict = claims.find((claim) => claim.id === button.dataset.annotation)?.verdict;
      else delete button.dataset.verdict;
    });
  }, [active, claims, decisions]);

  useEffect(() => {
    const pending = focusAfter.current;
    if (!pending) return;
    focusAfter.current = null;
    const card = table.current?.querySelector<HTMLElement>(`[data-claim="${pending.id}"]`);
    if (pending.target === "verdict") card?.querySelector<HTMLElement>("[data-verdict]")?.focus();
    else card?.querySelector<HTMLInputElement>("input")?.focus();
  }, [decisions]);

  const update = (id: string, change: Decision) => setDecisions((previous) => ({ ...previous, [id]: { ...previous[id], ...change } }));

  return (
    <div className="ax">
      <div className="ax__specimen" ref={specimen}>
        <div className="ax__tray-head">
          <p className="ax__tray-tag">Specimen · recorded answer</p>
          <p className="ax__tally" role="status">
            <strong>{done.length}</strong> of {claims.length} claims examined
          </p>
        </div>
        <p className="ax__hint">Tap a numbered claim to open its card.</p>
        {children}
      </div>

      <div className="ax__table">
        <ol className="ax__claims" ref={table}>
          {claims.map((claim, index) => {
            const decision = decisions[claim.id];
            const stamp = decision?.stamp;
            const verdict = STAMPS[claim.verdict];
            return (
              <li key={claim.id} className="ax-claim" data-claim={claim.id} data-active={active === claim.id || undefined} data-status={decision?.submitted ? verdict.status : undefined}>
                <div className="ax-claim__head">
                  <span className="ax-claim__n" aria-hidden="true">{index + 1}</span>
                  <div>
                    <p className="ax-claim__label">Claim {index + 1}</p>
                    <h3 tabIndex={-1}>"{claim.text}"</h3>
                  </div>
                </div>
                <Evidence card={claim.card} />
                {decision?.submitted && stamp ? (
                  <div className="ax-claim__verdict">
                    <p className="ax-stamp" data-status={verdict.status}>{verdict.mark} {verdict.label}</p>
                    <p tabIndex={-1} data-verdict>
                      <strong>{stamp === claim.verdict ? "Your stamp matches." : `Your stamp was ${STAMPS[stamp].label}.`}</strong> {claim.explanation}
                    </p>
                    <button type="button" className="button" onClick={() => {
                      focusAfter.current = { id: claim.id, target: "stamp" };
                      update(claim.id, { stamp: undefined, submitted: false });
                    }}>Restamp claim {index + 1}</button>
                  </div>
                ) : (
                  <div className="ax-claim__stamp">
                    <fieldset className="ax-stamps">
                      <legend>Stamp claim {index + 1}</legend>
                      {(Object.keys(STAMPS) as Stamp[]).map((option) => (
                        <label key={option} data-status={STAMPS[option].status}>
                          <input type="radio" name={`${group}-${claim.id}`} checked={stamp === option} onChange={() => { setActive(claim.id); update(claim.id, { stamp: option }); }} />
                          <span>{STAMPS[option].mark} {STAMPS[option].label}</span>
                        </label>
                      ))}
                    </fieldset>
                    <button type="button" className="button" data-variant="primary" disabled={!stamp} onClick={() => {
                      focusAfter.current = { id: claim.id, target: "verdict" };
                      update(claim.id, { submitted: true });
                    }}>Reveal verdict</button>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {done.length === claims.length && (
          <section className="ax__report" aria-label="Autopsy report">
            <p className="ax__tray-tag">Autopsy report</p>
            <p><strong>One answer, three kinds of claim.</strong> {claims.map((claim, index) => `Claim ${index + 1}: ${STAMPS[claim.verdict].label.toLowerCase()}.`).join(" ")} Your stamps matched {matched} of {claims.length}.</p>
          </section>
        )}
      </div>
    </div>
  );
}
