/**
 * A what-would-you-do moment inside a case: pick a choice, read its trade-off.
 * Never graded and never recorded; every choice can be tried. The rulings are
 * where decisions count.
 */
import { useId, useState } from "react";

export interface ChoiceReplyProps {
  prompt: string;
  choices: { label: string; reply: string }[];
  /** Small label above the prompt. */
  kicker?: string;
}

export function ChoiceReply({ prompt, choices, kicker }: ChoiceReplyProps) {
  const name = useId();
  const [picked, setPicked] = useState<number | null>(null);
  const choice = picked === null ? undefined : choices[picked];
  return (
    <div className="choice-reply">
      <fieldset className="choice-reply__set">
        <legend className="choice-reply__prompt">
          {kicker && <span className="choice-reply__kicker">{kicker}</span>}
          {prompt}
        </legend>
        {choices.map((c, i) => (
          <label key={c.label} className="choice-reply__option">
            <input type="radio" name={name} checked={picked === i} onChange={() => setPicked(i)} />
            <span>{c.label}</span>
          </label>
        ))}
      </fieldset>
      <p className="choice-reply__reply" role="status" data-shown={choice ? "" : undefined}>
        {choice && (
          <>
            <strong>Trade-off:</strong> {choice.reply}
            {choices.length > 1 && <span className="choice-reply__hint"> Try another choice to compare.</span>}
          </>
        )}
      </p>
    </div>
  );
}
