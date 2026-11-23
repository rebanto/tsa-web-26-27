import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ConfidenceDial } from "../components/checks/ConfidenceDial";
import type { Confidence } from "../core/contracts/vocab";

// cspell:ignore Verrier Larissa Despina Thalassa

const STAMPS = {
  verified: { label: "✓ Verified", status: "ok" },
  "made-up": { label: "✗ Made up", status: "bad" },
  unsupported: { label: "~ Unsupported", status: "unsure" },
} as const;

const CARDS = {
  facts: {
    label: "Fact sheet",
    title: "When was Neptune found?",
    body: "NASA's discovery section says Le Verrier sent his prediction to Galle, who found Neptune in 1846 on his first night of searching.",
    source: "nasa-neptune-facts",
    sourceLabel: "NASA · Discovery and Namesake",
  },
  paper: {
    label: "Imaging paper",
    title: "Count the flyby discoveries",
    body: "The imaging team's 1989 paper reports six new moons. NASA's detailed Neptune section names them: Proteus, Larissa, Despina, Galatea, Thalassa and Naiad.",
    source: "voyager-neptune-imaging",
    sourceLabel: "Smith et al. · Abstract, p. 1422",
  },
  lookup: {
    label: "Link audit",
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

type Decision = { stamp?: Stamp; confidence?: Confidence; submitted?: boolean };

export function T3EvidenceDesk({ claims, children }: { claims: [Claim, ...Claim[]]; children: ReactNode }) {
  const [claim, setClaim] = useState(claims[0]);
  const [card, setCard] = useState<Card>(claims[0].card);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const sheet = useRef<HTMLDialogElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const desktop = useRef<HTMLElement>(null);
  const group = useId();
  const decision = decisions[claim.id];
  const selectedStamp = decision?.stamp;
  const correct = selectedStamp === claim.verdict;
  const evidence = CARDS[card];
  const verdictCount = Object.values(decisions).filter((item) => item.submitted).length;
  const focusAfterStamp = useRef<"verdict" | "stamp" | null>(null);

  useEffect(() => {
    const dialog = sheet.current;
    const controller = new AbortController();
    dialog?.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    }, { signal: controller.signal });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const desk = sheet.current?.open ? sheet.current : desktop.current;
    if (focusAfterStamp.current === "verdict") desk?.querySelector<HTMLElement>("[data-verdict]")?.focus();
    if (focusAfterStamp.current === "stamp") desk?.querySelector<HTMLInputElement>("[data-stamps] input")?.focus();
    focusAfterStamp.current = null;
  }, [decision?.submitted]);

  useEffect(() => {
    const annotated = transcript.current?.querySelectorAll<HTMLButtonElement>("button[data-annotation]");
    const controller = new AbortController();
    annotated?.forEach((button) => {
      const target = claims.find((item) => item.id === button.dataset.annotation);
      if (!target) return;
      button.setAttribute("aria-pressed", String(target.id === claim.id));
      button.addEventListener("click", () => {
        setClaim(target);
        setCard(target.card);
        if (!window.matchMedia("(min-width: 900px)").matches) sheet.current?.showModal();
      }, { signal: controller.signal });
      button.disabled = false;
    });
    return () => controller.abort();
  }, [claim.id, claims]);

  function updateDecision(change: Decision) {
    setDecisions((previous) => ({
      ...previous,
      [claim.id]: { ...previous[claim.id], ...change },
    }));
  }

  function desk(surface: "desktop" | "sheet") {
    return (
      <>
        <p className="investigation__claim"><strong>Inspecting:</strong> {claim.text}</p>
        <fieldset className="segmented investigation__choices">
          <legend className="visually-hidden">Evidence cards</legend>
          {Object.entries(CARDS).map(([id, item]) => (
            <label key={id}>
              <input type="radio" name={`${group}-${surface}-card`} checked={id === card} onChange={() => setCard(id as Card)} />
              <span>{item.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="investigation__record">
          <h3>{evidence.title}</h3>
          {"body" in evidence ? (
            <>
              <p>{evidence.body}</p>
              <a className="investigation__link" href={`/references/#${evidence.source}`}>{evidence.sourceLabel}</a>
              {card === "paper" && (
                <>
                  <p>NASA’s short summary says five. Its detailed section lists six, so compare that section with the paper.</p>
                  <a className="investigation__link" href="/references/#nasa-voyager-2">NASA · Voyager 2 at Neptune</a>
                </>
              )}
            </>
          ) : (
            <>
              <ul>
                <li>1 · Royal Astronomical Society of Canada: page missing (404).</li>
                <li>2 and 3 · NASA: both redirect to a general planets index.</li>
                <li>4 · National Academy of Sciences: access denied (403).</li>
              </ul>
              <p>Checked November 23, 2026. These results cover the addresses supplied in the reply.</p>
              <a className="investigation__link" href="/references/#nasa-planets-index">NASA · Redirect destination</a>
            </>
          )}
        </div>
        {decision?.submitted && selectedStamp ? (
          <div className="investigation__record">
            <span className="status" data-status={STAMPS[claim.verdict].status}>{STAMPS[claim.verdict].label}</span>
            <p tabIndex={-1} data-verdict>
              {correct ? "Your stamp matches." : `Your stamp was ${STAMPS[selectedStamp].label}.`} {claim.explanation}
            </p>
            <button type="button" className="button" onClick={() => {
              focusAfterStamp.current = "stamp";
              updateDecision({ stamp: undefined, confidence: undefined, submitted: false });
            }}>Restamp claim</button>
          </div>
        ) : (
          <div className="investigation__stamp">
            <fieldset className="segmented investigation__choices" data-stamps>
              <legend>Stamp this claim</legend>
              {(Object.keys(STAMPS) as Stamp[]).map((stamp) => (
                <label key={stamp}>
                  <input type="radio" name={`${group}-${surface}-stamp`} checked={selectedStamp === stamp} onChange={() => updateDecision({ stamp })} />
                  <span>{STAMPS[stamp].label}</span>
                </label>
              ))}
            </fieldset>
            <ConfidenceDial value={decision?.confidence ?? null} onChange={(confidence) => updateDecision({ confidence })} />
            <button
              type="button"
              className="button"
              data-variant="primary"
              disabled={!selectedStamp || decision?.confidence === undefined}
              onClick={() => {
                focusAfterStamp.current = "verdict";
                setCard(claim.card);
                updateDecision({ submitted: true });
              }}
            >Reveal verdict</button>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="investigation investigation--autopsy">
      <div ref={transcript}>
        <h2>Recorded answer</h2>
        <p className="investigation__note" role="status">{verdictCount} of {claims.length} verdicts checked</p>
        {children}
      </div>
      <section ref={desktop} className="investigation__desktop-desk" aria-label="Evidence desk">
        <h2>Evidence desk</h2>
        {desk("desktop")}
      </section>
      <dialog ref={sheet} className="investigation__sheet" aria-labelledby={`${group}-evidence`}>
        <div className="investigation__sheet-panel">
          <div className="investigation__sheet-head">
            <h2 id={`${group}-evidence`}>Evidence desk</h2>
            <button type="button" className="button" onClick={() => sheet.current?.close()}>Close</button>
          </div>
          {desk("sheet")}
        </div>
      </dialog>
    </div>
  );
}
