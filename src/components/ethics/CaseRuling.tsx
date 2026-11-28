/**
 * The rulings of one Ethics case, placed wherever the case page wants them.
 * Each ruling is the shared check body (LessonChecks' CheckBody), so the
 * ethics.ruling event, the Ethics Profile, XP and Progress work exactly as on
 * a guided lesson. When every ruling of the lesson is in (across all the
 * CaseRuling islands on the page), the lesson is recorded as completed once.
 */
import { useEffect, useRef, useState } from "react";
import type { Check } from "../../core/contracts/checks";
import type { Section } from "../../core/contracts/vocab";
import { getClientStore, useMineProgressEvents } from "../../core/client-store";
import { CheckBody, type CheckSource } from "../checks/LessonChecks";

export interface CaseRulingProps {
  lessonId: string;
  section: Section;
  /** The rulings shown here. */
  checks: Check[];
  /** Every check id in the lesson, for completion. */
  allCheckIds: string[];
  sources?: Record<string, CheckSource>;
  /** A short title per ruling shown here, e.g. "The flag". */
  labels?: string[];
  /** Element id to move to after the last ruling here. */
  nextTarget?: string;
  nextLabel?: string;
}

/** Lessons this page already recorded, shared by every island on the page. */
const recordedHere = new Set<string>();

export function CaseRuling({ lessonId, section, checks, allCheckIds, sources = {}, labels = [], nextTarget, nextLabel = "Continue" }: CaseRulingProps) {
  const events = useMineProgressEvents();
  const [local, setLocal] = useState<Record<string, boolean>>({});
  const answered = (id: string) =>
    Boolean(local[id]) || events.some((e) => (e.type === "check.answered" || e.type === "ethics.ruling") && e.checkId === id);
  const allDone = allCheckIds.length > 0 && allCheckIds.every(answered);

  useEffect(() => {
    if (!allDone || recordedHere.has(lessonId)) return;
    recordedHere.add(lessonId);
    if (events.some((e) => e.type === "lesson.completed" && e.lessonId === lessonId)) return;
    getClientStore().record({ type: "lesson.completed", at: Date.now(), lessonId, section });
  }, [allDone, events, lessonId, section]);

  const root = useRef<HTMLDivElement>(null);
  const goNext = (index: number) => {
    const cards = root.current?.querySelectorAll<HTMLElement>(".case-ruling");
    const following = cards?.[index + 1];
    // Inside LessonSteps the target may sit on a later step: open it first.
    if (!following && nextTarget) document.dispatchEvent(new CustomEvent("syw:reveal", { detail: { id: nextTarget } }));
    const target = following ?? (nextTarget ? document.getElementById(nextTarget) : null);
    if (!target) return;
    target.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    target.focus({ preventScroll: true });
  };

  return (
    <div className="case-rulings" ref={root}>
      {checks.map((check, index) => (
        <RulingCard
          key={check.id}
          check={check}
          lessonId={lessonId}
          label={labels[index] ?? `Ruling ${index + 1} of ${checks.length}`}
          before={!local[check.id] && answered(check.id)}
          upcoming={index > 0 && !answered(checks[index - 1]!.id)}
          sources={check.sources.flatMap((id) => (sources[id] ? [sources[id]] : []))}
          onDone={() => setLocal((prev) => ({ ...prev, [check.id]: true }))}
          onNext={() => goNext(index)}
          nextLabel={index + 1 < checks.length ? "Next ruling" : nextLabel}
        />
      ))}
    </div>
  );
}

function RulingCard({
  check,
  lessonId,
  label,
  before,
  upcoming,
  sources,
  onDone,
  onNext,
  nextLabel,
}: {
  check: Check;
  lessonId: string;
  label: string;
  before: boolean;
  upcoming: boolean;
  sources: CheckSource[];
  onDone: () => void;
  onNext: () => void;
  nextLabel: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  return (
    <div ref={cardRef} id={check.id} className="check-card case-ruling" data-upcoming={upcoming || undefined} tabIndex={-1}>
      <h3 className="case-ruling__title">{label}</h3>
      {before && <p className="case-ruling__before">You ruled on this before. Only your first ruling counts.</p>}
      <CheckBody check={check} lessonId={lessonId} sources={sources} onDone={onDone} onNext={onNext} nextLabel={nextLabel} cardRef={cardRef} />
    </div>
  );
}
