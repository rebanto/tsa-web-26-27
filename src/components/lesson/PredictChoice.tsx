import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * The opening prediction as a choice. Each answer branches to its own short
 * reply, so the lesson responds to what you think before you test it. Never
 * graded and never XP: the figure is how you find out. The choice is kept in
 * this browser so the recap can remind you of it.
 */
export interface PredictChoiceProps {
  lessonId: string;
  question: string;
  choices: { label: string; reply: string }[];
  confirm?: boolean;
}

const key = (lessonId: string) => `syw:predict:${lessonId}`;
const sessionPredictions = new Map<string, number>();

export function readPrediction(lessonId: string): number | null {
  const session = sessionPredictions.get(lessonId);
  if (session !== undefined) return session;
  try {
    const raw = localStorage.getItem(key(lessonId));
    return raw === null ? null : Number(raw);
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  document.addEventListener("syw:predicted", onChange);
  return () => document.removeEventListener("syw:predicted", onChange);
}

export function usePrediction(lessonId: string) {
  // Read from this browser after hydration; the server renders no choice.
  return useSyncExternalStore(subscribe, () => readPrediction(lessonId), () => null);
}

export function PredictChoice({ lessonId, question, choices, confirm = false }: PredictChoiceProps) {
  const saved = usePrediction(lessonId);
  const picked = saved !== null && Number.isInteger(saved) && saved >= 0 && saved < choices.length ? saved : null;
  const [selection, setSelection] = useState<number | null>(null);
  const replyRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const next = document.querySelector<HTMLButtonElement>("[data-prediction-next]");
    if (next && picked !== null) next.textContent = "Continue";
  }, [picked]);

  useEffect(() => {
    if (confirm && selection !== null && picked !== null) replyRef.current?.focus();
  }, [confirm, selection, picked]);

  function choose(i: number) {
    try {
      localStorage.setItem(key(lessonId), String(i));
    } catch {
      sessionPredictions.set(lessonId, i);
    }
    document.dispatchEvent(new CustomEvent("syw:predicted", { detail: { lessonId, choice: i } }));
  }

  return (
    <div className="predict">
      <fieldset className="predict__choices" disabled={picked !== null}>
        <legend className="predict__question">{question}</legend>
        {choices.map((c, i) => (
          <label key={i} className="predict__choice">
            <input type="radio" name={`predict-${lessonId}`} checked={(picked ?? selection) === i} onChange={() => confirm ? setSelection(i) : choose(i)} />
            <span>{c.label}</span>
          </label>
        ))}
        {confirm && picked === null && (
          <button type="button" className="button" disabled={selection === null} onClick={() => selection !== null && choose(selection)}>
            Lock in prediction
          </button>
        )}
      </fieldset>
      <p className="predict__reply" ref={replyRef} tabIndex={confirm ? -1 : undefined} role="status" data-shown={picked !== null || undefined}>
        {picked !== null && (
          <>
            <strong>Your prediction: {choices[picked]!.label}</strong> {choices[picked]!.reply}
          </>
        )}
      </p>
    </div>
  );
}
