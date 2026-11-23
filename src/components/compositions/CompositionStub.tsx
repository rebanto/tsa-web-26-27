/**
 * STUB for the six shared figure compositions (WP1.3). Each renders a labeled
 * frame showing its config, so lessons can mount real figure data now. WP2.1
 * builds the real ones (360px first, tap alternative for every drag,
 * reduced-motion and text/table fallbacks).
 */
import type { Composition } from "../../core/contracts/lesson";

export const COMPOSITION_INFO: Record<Composition, { name: string; does: string }> = {
  "reveal-a-split": { name: "Reveal a split", does: "Guess, then see the real distribution." },
  "matched-pair": { name: "Matched pair", does: "Two things side by side, difference highlighted." },
  "tap-to-mark": { name: "Tap to mark", does: "Mark parts of a text, or tap items into bins." },
  "drag-a-threshold": { name: "Drag a threshold", does: "Move points or a line and watch the result change." },
  "case-fold": { name: "Case fold", does: "Facts revealed in order, then the outcome." },
  "annotated-specimen": { name: "Annotated specimen", does: "A thing with labeled parts and a numbered caption." },
};

export interface CompositionStubProps {
  composition: Composition;
  config: Record<string, unknown>;
}

export function CompositionStub({ composition, config }: CompositionStubProps) {
  const info = COMPOSITION_INFO[composition];
  return (
    <div className="composition-stub" data-composition={composition}>
      <p className="composition-stub__name">
        <strong>{info.name}</strong> <span className="muted">(stub)</span>
      </p>
      <p>{info.does}</p>
      <pre>{JSON.stringify(config, null, 2)}</pre>
    </div>
  );
}
