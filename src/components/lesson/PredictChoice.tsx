import { useEffect, useSyncExternalStore } from "react";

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

export function PredictChoice({ lessonId, question, choices }: PredictChoiceProps) {
  const saved = usePrediction(lessonId);
  const picked = saved !== null && Number.isInteger(saved) && saved >= 0 && saved < choices.length ? saved : null;

  useEffect(() => {
    const next = document.querySelector<HTMLButtonElement>("[data-prediction-next]");
    if (next && picked !== null) next.textContent = "Continue";
  }, [picked]);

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
            <input type="radio" name={`predict-${lessonId}`} checked={picked === i} onChange={() => choose(i)} />
            <span>{c.label}</span>
          </label>
        ))}
      </fieldset>
      <p className="predict__reply" role="status" data-shown={picked !== null || undefined}>
        {picked !== null && (
          <>
            <strong>Your prediction: {choices[picked]!.label}</strong> {choices[picked]!.reply}
          </>
        )}
      </p>
    </div>
  );
}
