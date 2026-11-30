/**
 * The quick check (last intake step): five multiple-choice items, one at a
 * time, chosen by src/core/engine/placement.ts. Each answer is recorded as a
 * `placement.answered` event. None of it earns XP.
 */
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import type { PlacementItem } from "../../core/contracts/placement";
import { getClientStore } from "../../core/client-store";
import { estimate, latestProfile, traceKnowledge } from "../../core/engine/knowledge";
import { nextPlacementItem, PLACEMENT_LENGTH, type PlacementAnswer } from "../../core/engine/placement";
import type { EngineCatalog } from "../../core/engine/catalog";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { Choice } from "./choice";

/** The next item for this round, using the estimates the saved history gives. */
export function pickItem(catalog: EngineCatalog, answers: readonly PlacementAnswer[]): PlacementItem | null {
  const events = getClientStore().mineEvents();
  const tracer = traceKnowledge(catalog, events);
  const profile = latestProfile(events);
  return nextPlacementItem(catalog.placement, answers, (m) => estimate(tracer.knowledge, m, profile));
}

interface Props {
  catalog: EngineCatalog;
  first: PlacementItem;
  onDone: () => void;
  onSkip: () => void;
  onBack: () => void;
}

export function Placement({ catalog, first, onDone, onSkip, onBack }: Props) {
  const [answers, setAnswers] = useState<PlacementAnswer[]>([]);
  const [item, setItem] = useState(first);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const question = useRef<HTMLLegendElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (moved.current) question.current?.focus();
  }, [item]);
  useEffect(() => {
    if (checked) document.getElementById("placement-next")?.focus();
  }, [checked]);

  const number = answers.length + (checked ? 0 : 1);
  const right = checked && picked === item.answer;

  function check() {
    if (picked === null) return;
    const correct = picked === item.answer;
    getClientStore().record({ type: "placement.answered", at: Date.now(), itemId: item.id, mechanism: item.mechanism, correct });
    setAnswers((list) => [...list, { itemId: item.id, correct }]);
    setChecked(true);
  }

  function next() {
    const upcoming = answers.length >= PLACEMENT_LENGTH ? null : pickItem(catalog, answers);
    if (!upcoming) return onDone();
    moved.current = true;
    setItem(upcoming);
    setPicked(null);
    setChecked(false);
  }

  const lastOne = answers.length >= PLACEMENT_LENGTH;

  return (
    <>
      <div className="flex animate-fade-up flex-col gap-5" key={item.id}>
        <p className="text-sm text-muted-foreground">Question {Math.min(number, PLACEMENT_LENGTH)} of {PLACEMENT_LENGTH}</p>
        <fieldset className="flex flex-col gap-3">
          <legend ref={question} tabIndex={-1} className="mb-4 text-xl font-semibold text-balance outline-none">{item.prompt}</legend>
          {item.options.map((text, index) => {
            const isAnswer = checked && index === item.answer;
            const isWrongPick = checked && index === picked && index !== item.answer;
            return (
              <Choice key={text} type="radio" name="placement" checked={picked === index} disabled={checked}
                onChange={() => setPicked(index)} label={text}
                className={cn(isAnswer && "!border-ok", isWrongPick && "!border-bad")}
                mark={isAnswer
                  ? <span className="ml-2 inline-flex items-center gap-1 text-sm font-semibold text-ok"><Check className="size-3.5" aria-hidden="true" />Right answer</span>
                  : isWrongPick
                    ? <span className="ml-2 inline-flex items-center gap-1 text-sm font-semibold text-bad"><X className="size-3.5" aria-hidden="true" />Your answer</span>
                    : undefined} />
            );
          })}
        </fieldset>
        <div aria-live="polite" className="flex flex-col gap-1">
          {checked && (
            <>
              <p className={cn("flex items-center gap-2 font-semibold", right ? "text-ok" : "text-bad")}>
                {right ? <Check className="size-4" aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}
                {right ? "Right" : "Not quite"}
              </p>
              <p className="text-muted-foreground">{item.explanation}</p>
            </>
          )}
        </div>
        <p className="text-sm text-muted-foreground">This doesn't affect your XP. It sets where your path starts; lessons are skipped once your answers show you know them.</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {answers.length === 0
          ? <Button variant="ghost" onClick={onBack}>Back</Button>
          : <span />}
        <div className="flex items-center gap-3">
          <Button variant="link" onClick={onSkip}>Skip the quick check</Button>
          {checked
            ? <Button id="placement-next" onClick={next}>{lastOne ? "See my path" : "Next"} <ArrowRight aria-hidden="true" /></Button>
            : <Button onClick={check} disabled={picked === null}>Check answer</Button>}
        </div>
      </div>
    </>
  );
}
