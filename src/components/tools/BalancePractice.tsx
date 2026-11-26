import { useState } from "react";

const SUBTRACT_FROM = [
  { id: "left", label: "Left only" },
  { id: "right", label: "Right only" },
  { id: "both", label: "Both sides" },
] as const;

export function BalancePractice() {
  const [side, setSide] = useState<(typeof SUBTRACT_FROM)[number]["id"]>();
  const [divided, setDivided] = useState(false);
  const left = divided ? "x" : side === "left" || side === "both" ? "3x" : "3x + 5";
  const right = divided ? 5 : side === "right" || side === "both" ? 15 : 20;
  const heavier = side === "left" ? "right" : side === "right" ? "left" : undefined;
  const comparison = heavier === "right" ? "<" : heavier === "left" ? ">" : "=";

  return (
    <div className="balance">
      <div className="balance__scale" data-heavier={heavier} aria-hidden="true">
        <div className="balance__beam">
          <span className="balance__pan">{left}</span>
          <span className="balance__pan">{right}</span>
        </div>
        <div className="balance__stand" />
      </div>

      <fieldset className="balance__controls">
        <legend>Where will you subtract 5?</legend>
        {SUBTRACT_FROM.map(({ id, label }) => (
          <button key={id} type="button" className="button" aria-pressed={side === id} onClick={() => {
            setSide(id);
            setDivided(false);
          }}>{label}</button>
        ))}
      </fieldset>

      <div className="balance__result" role="status">
        <p><strong className="mono">{left} {comparison} {right}.</strong>{" "}
          {heavier ? `The ${heavier} side is now heavier by 5.` : "Both sides balance."}
        </p>
        {divided && <p>Check in the original equation: 3(5) + 5 = 20. Both sides equal 20.</p>}
      </div>

      <button type="button" className="button balance__divide" disabled={side !== "both"}
        aria-pressed={divided} onClick={() => setDivided((value) => !value)}>
        Divide both sides by 3
      </button>
    </div>
  );
}
