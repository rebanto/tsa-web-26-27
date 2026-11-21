/**
 * The confidence dial: the one signature control (philosophy.md). Identical
 * everywhere a factual prediction is asked for. Three options only.
 * Keyboard: arrow keys move between options (native radio group); the check
 * bar adds 1–3 shortcuts on desktop.
 */
import { useId } from "react";
import { CONFIDENCE_LABELS, CONFIDENCE_LEVELS, type Confidence } from "../../core/contracts/vocab";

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
          <span>{CONFIDENCE_LABELS[level]}</span>
        </label>
      ))}
    </fieldset>
  );
}
