/**
 * The confidence dial: the one signature control (philosophy.md). Identical
 * wherever confidence judgment is part of a factual check. No default choice.
 * Keyboard: arrow keys move between options (native radio group).
 */
import { useId } from "react";
import { CONFIDENCE_LABELS, CONFIDENCE_LEVELS, type Confidence } from "../../core/contracts/vocab";

const SHORT: Partial<Record<Confidence, string>> = { [1 / 3]: "~33%" } as Partial<Record<Confidence, string>>;

export interface ConfidenceDialProps {
  value: Confidence | null;
  onChange: (value: Confidence) => void;
  disabled?: boolean;
}

export function ConfidenceDial({ value, onChange, disabled = false }: ConfidenceDialProps) {
  const name = useId();
  return (
    <fieldset className="segmented confidence-dial" disabled={disabled}>
      <legend>How sure are you?</legend>
      {CONFIDENCE_LEVELS.map((level) => (
        <label key={level}>
          <input
            type="radio"
            name={name}
            value={level}
            checked={value === level}
            onChange={() => onChange(level)}
          />
          {/* Short on screen so all five fit one row at 360px; the full words for screen readers. */}
          <span aria-hidden="true">{SHORT[level] ?? CONFIDENCE_LABELS[level]}</span>
          <span className="visually-hidden">{CONFIDENCE_LABELS[level]}</span>
        </label>
      ))}
    </fieldset>
  );
}
