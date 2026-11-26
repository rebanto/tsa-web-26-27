/**
 * T2 "Prompt golf", after promptgolf.app's idea (reach the target with the fewest words),
 * played on three recordings instead of a live model. Pick a prompt, tap a clause or a
 * hole, and the parts of the recorded reply it bought light up. Then write your own
 * shortest prompt; a deterministic caddie checks whether it asks for each hole.
 */
import { useId, useState } from "react";
import { caddie, HOLES, words, type GolfRound, type Hole } from "./t2-golf";

interface Props {
  rounds: GolfRound[];
}

type Focus = { kind: "hole"; hole: Hole } | { kind: "clause"; index: number } | null;

export function PromptGolf({ rounds }: Props) {
  const id = useId();
  const [pick, setPick] = useState(0);
  const [focus, setFocus] = useState<Focus>(null);
  const [draft, setDraft] = useState("");
  const round = rounds[pick]!;
  const best = Math.min(...rounds.filter((r) => HOLES.every((h) => r.holes[h.id].hit)).map((r) => r.strokes));

  const clause = focus?.kind === "clause" ? round.clauses[focus.index] : undefined;
  const lit: Hole | undefined = focus?.kind === "hole" ? focus.hole : clause?.asks && clause.asks !== "length" ? clause.asks : undefined;
  const explain = (): string => {
    if (!focus) return "Tap a clause in the prompt, or a hole on the card, to see what it bought.";
    if (focus.kind === "hole") {
      const { hit, asked } = round.holes[focus.hole];
      const goal = HOLES.find((h) => h.id === focus.hole)!.goal.toLowerCase();
      if (hit && asked) return `Asked for and delivered: the reply ${goal}.`;
      if (hit) return `Not asked for, but there anyway. In this run, steps were a likely way to continue "Solve…".`;
      return `Not asked for, and not in the reply. Nothing in this prompt pointed the next tokens there.`;
    }
    if (clause?.asks === "length") return `A word limit. This reply is ${round.replyWords} words.`;
    if (clause?.asks) {
      const n = round.reply.filter((p) => p.hole === clause.asks).length;
      const goal = HOLES.find((h) => h.id === clause.asks)!.goal.toLowerCase();
      return `This clause asks for a reply that ${goal}. ${n} ${n === 1 ? "part" : "parts"} of the reply answer it.`;
    }
    return "No part of the reply we can point to. It sets the task or the audience.";
  };

  const yours = caddie(draft);
  const yourStrokes = words(draft);
  const allThree = HOLES.every((h) => yours[h.id]);

  return (
    <div className="golf">
      <div className="golf__tabs" role="radiogroup" aria-label="Recorded prompt">
        {rounds.map((r, i) => (
          <label key={r.id} className="golf__tab">
            <input type="radio" name={`${id}-round`} checked={pick === i} onChange={() => { setPick(i); setFocus(null); }} />
            <span className="golf__tab-name">{r.name}</span>
            <span className="golf__tab-strokes mono">{r.strokes} strokes</span>
          </label>
        ))}
      </div>

      <div className="golf__card" role="group" aria-label={`Scorecard: ${round.name} prompt`}>
        {HOLES.map((h) => {
          const { hit, asked } = round.holes[h.id];
          const on = focus?.kind === "hole" && focus.hole === h.id;
          return (
            <button key={h.id} type="button" className="golf__hole" aria-pressed={on} data-hit={hit || undefined}
              onClick={() => setFocus(on ? null : { kind: "hole", hole: h.id })}>
              <span className="golf__hole-mark" aria-hidden="true">{hit ? "✓" : "–"}</span>
              <span className="golf__hole-name">{h.name}</span>
              <span className="golf__hole-asked">{hit ? "in reply" : "missing"} · {asked ? "asked" : "not asked"}</span>
            </button>
          );
        })}
      </div>

      <div className="golf__pair">
        <div className="golf__prompt">
          <p className="golf__label">Prompt · {round.strokes} strokes</p>
          <p className="golf__clauses">
            {round.clauses.map((c, i) => {
              const on = focus?.kind === "clause" && focus.index === i;
              return (
                <button key={i} type="button" className="golf__clause" aria-pressed={on} data-asks={c.asks}
                  onClick={() => setFocus(on ? null : { kind: "clause", index: i })}>{c.text.trim()}</button>
              );
            })}
          </p>
        </div>
        <div className="golf__reply" data-ai-example>
          <p className="golf__label">Recorded reply · {round.replyWords} words</p>
          <p className="golf__text mono">
            {round.reply.map((piece, i) =>
              piece.hole ? <mark key={i} className="golf__span" data-hole={piece.hole} data-lit={piece.hole === lit || undefined}>{piece.text}</mark> : <span key={i}>{piece.text}</span>,
            )}
          </p>
        </div>
      </div>
      <p className="golf__explain" role="status">{explain()}</p>

      <details className="golf__yours disclosure">
        <summary>Your turn: par {best} strokes</summary>
        <p>Write the shortest prompt you think would get all three holes from the same model. The caddie only checks whether your words <em>ask</em> for each hole. It can&apos;t run a model, and nothing you type leaves this page.</p>
        <label className="golf__label" htmlFor={`${id}-draft`}>Your prompt</label>
        <textarea id={`${id}-draft`} className="golf__draft" rows={3} value={draft} onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a prompt for 3x + 5 = 20" />
        <ul className="golf__caddie" aria-label="What your prompt asks for">
          {HOLES.map((h) => <li key={h.id} data-hit={yours[h.id] || undefined}><span aria-hidden="true">{yours[h.id] ? "✓" : "–"}</span> {h.name}: {yours[h.id] ? "asked" : "not asked yet"}</li>)}
        </ul>
        <p className="golf__score" aria-live="polite">
          {draft.trim() === "" ? "Strokes: 0" : allThree
            ? `${yourStrokes} strokes, all three holes asked for. ${yourStrokes < best ? `${best - yourStrokes} under par.` : yourStrokes === best ? "Par." : `${yourStrokes - best} over par.`} Whether a model follows it is the next test.`
            : `${yourStrokes} strokes. Ask for every hole to finish.`}
        </p>
      </details>
    </div>
  );
}
