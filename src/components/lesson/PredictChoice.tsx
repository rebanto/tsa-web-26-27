import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "../ui/button";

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
  confirmChoice?: boolean;
  appearance?: "lesson";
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

export function useValidPrediction(lessonId: string, choiceCount: number) {
  const saved = usePrediction(lessonId);
  return saved !== null && Number.isInteger(saved) && saved >= 0 && saved < choiceCount ? saved : null;
}

export function PredictChoice({ lessonId, question, choices, confirmChoice = false, appearance }: PredictChoiceProps) {
  const picked = useValidPrediction(lessonId, choices.length);
  const [pending, setPending] = useState<number | null>(null);
  const replyRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (confirmChoice && pending !== null && picked !== null) replyRef.current?.focus();
  }, [confirmChoice, pending, picked]);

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

  const restyled = appearance === "lesson";
  const save = () => { if (picked === null && pending !== null) choose(pending); };

  return (
    <div className={restyled ? "predict grid gap-3" : "predict"}>
      <fieldset className={restyled ? "predict__choices m-0 grid min-w-0 gap-2 border-0 p-0" : "predict__choices"} disabled={picked !== null}>
        <legend className={restyled ? "predict__question mb-3 p-0 font-semibold" : "predict__question"}>{question}</legend>
        {choices.map((c, i) => (
          <label key={i} className={restyled
            ? "predict__choice flex min-h-11 items-center gap-3 rounded-md border border-input px-3 py-2 leading-snug not-has-[:disabled]:cursor-pointer not-has-[:disabled]:hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-primary-wash has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
            : "predict__choice"}>
            <input className={restyled ? "m-0 shrink-0 accent-primary" : undefined} type="radio" name={`predict-${lessonId}`} checked={(picked ?? pending) === i} onChange={() => confirmChoice ? setPending(i) : choose(i)} />
            <span>{c.label}</span>
          </label>
        ))}
      </fieldset>
      {confirmChoice && (restyled ? (
        picked === null && <Button className="predict__confirm justify-self-start" disabled={pending === null} onClick={save}>Save prediction</Button>
      ) : (
        <button
          type="button"
          className="button predict__confirm"
          disabled={picked === null && pending === null}
          aria-disabled={picked !== null}
          onClick={save}
        >
          {picked === null ? "Lock in my prediction" : "Prediction saved"}
        </button>
      ))}
      <p className={restyled ? "predict__reply text-sm text-muted-foreground empty:hidden" : "predict__reply"} ref={replyRef} tabIndex={confirmChoice ? -1 : undefined} role="status" data-shown={picked !== null || undefined}>
        {picked !== null && (
          <>
            <strong>Your prediction: {choices[picked]!.label}</strong> {choices[picked]!.reply}
          </>
        )}
      </p>
    </div>
  );
}
