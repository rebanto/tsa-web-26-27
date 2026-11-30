/**
 * WP2.1 Check Engine. Renders every generic check type (src/checks/generic.ts):
 *   - multiple-choice, sort (tap an item, then tap its bin), tap-to-mark,
 *     spot-the-misconception: factual, graded ✓ / ✗
 *   - ruling (Ethics): your call, lenses and optional new evidence
 *
 * Guided lessons show one check at a time and keep the others mounted.
 *
 * Answer reveal (visual.md §5):
 *   - factual: the right answer, why, the source and XP
 *   - ethics: the real outcome, the strongest counter-argument, and the
 *     learner's Ethics Profile update
 * Reveals move a little (a pop on a right answer, the reveal sliding in; a wrong
 * pick stays quiet), all off under prefers-reduced-motion. No sound or
 * vibration. A wrong multiple-choice answer branches to "Try again" (no XP:
 * only the first answer counts).
 *
 * Keyboard (one-key answers): `1`–`9` choose, `Enter` checks, and after the
 * reveal `Enter` or `Space` moves to the next step. Touch never needs keys.
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { Check } from "../../core/contracts/checks";
import type { SpotTheMisconceptionPayload } from "../../checks/generic";
import type { z } from "zod";
import { LENS_LABELS, type Lens, type Section } from "../../core/contracts/vocab";
import { ETHICS_STEP_XP } from "../../core/scoring";
import { ethicsProfile, factualRevealSummary, firstRulings } from "../../core/selectors";
import { getClientStore, useMineProgressEvents } from "../../core/client-store";
import { CheckAnswerButton, CheckBar } from "./CheckBar";
import { CountUp } from "../puzzles/CountUp";
import { answerKey } from "./answer-keys";
import { usePracticeMode } from "./practice-mode";

/** A registry source, resolved on the server so the reveal can name it. */
export interface CheckSource {
  id: string;
  /** Short citation, e.g. "Weizenbaum, 1976". */
  cite: string;
  title: string;
}

export interface LessonChecksProps {
  lessonId: string;
  section: Section;
  checks: Check[];
  /** Sources the checks cite, by id. Ids without an entry are skipped. */
  sources?: Record<string, CheckSource>;
  guided?: boolean;
}

type StepState = "done" | "current" | "upcoming";

/** Which check is the current step: the first one not answered yet. */
export function stepStates(checkIds: readonly string[], answered: ReadonlySet<string>): StepState[] {
  const current = checkIds.findIndex((id) => !answered.has(id));
  return checkIds.map((id, i) => (answered.has(id) ? "done" : i === current ? "current" : "upcoming"));
}

const FOCUSABLE = "input:not(:disabled), button:not(:disabled), a[href]";

export function LessonChecks({ lessonId, section, checks, sources = {}, guided = false }: LessonChecksProps) {
  // Answers always go into the learner's own profile, so completion is judged
  // there too, even while the labeled sample profile is on screen.
  const events = useMineProgressEvents();
  const [completedLocally, setCompletedLocally] = useState<Record<string, boolean>>({});
  const [activeCheck, setActiveCheck] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const answered = new Set(
    checks
      .map((c) => c.id)
      .filter(
        (id) =>
          completedLocally[id] ||
          events.some((e) => (e.type === "check.answered" || e.type === "ethics.ruling") && e.checkId === id),
      ),
  );
  const states = stepStates(
    checks.map((c) => c.id),
    answered,
  );
  const allDone = checks.length > 0 && answered.size === checks.length;
  const unanswered = states.indexOf("current");
  const shown = activeCheck ?? (unanswered < 0 ? 0 : unanswered);

  useEffect(() => {
    const alreadyCompleted = events.some((e) => e.type === "lesson.completed" && e.lessonId === lessonId);
    if (allDone && !alreadyCompleted) {
      getClientStore().record({ type: "lesson.completed", at: Date.now(), lessonId, section });
    }
  }, [allDone, events, lessonId, section]);

  // The takeaway is the last step; it stays dimmed until every check is answered.
  useEffect(() => {
    document.getElementById(`takeaway-${lessonId}`)?.toggleAttribute("data-upcoming", checks.length > 0 && !allDone);
  }, [allDone, checks.length, lessonId]);

  useEffect(() => {
    if (!guided) return;
    const showTarget = (target: string) => {
      const index = checks.findIndex((check) => check.id === target);
      if (index >= 0) setActiveCheck(index);
    };
    const requestedCheck = (event: Event) => {
      const { lesson, target } = (event as CustomEvent<{ lesson: string; target: string }>).detail;
      if (lesson === lessonId) showTarget(target);
    };
    if (!sectionRef.current?.closest("[data-lsteps-sequential]")) showTarget(window.location.hash.slice(1));
    document.addEventListener("syw:show-check", requestedCheck);
    return () => document.removeEventListener("syw:show-check", requestedCheck);
  }, [checks, guided, lessonId]);

  const markDone = (checkId: string, idx: number) => {
    if (guided) setActiveCheck(idx);
    setCompletedLocally((prev) => ({ ...prev, [checkId]: true }));
  };

  const focusCard = (idx: number) => {
    setActiveCheck(idx);
    requestAnimationFrame(() => sectionRef.current?.querySelectorAll<HTMLElement>(".check-card")[idx]?.focus());
  };

  /** Moves focus (and the scroll) to the step after `idx`. */
  const goToStep = (idx: number) => {
    const article = sectionRef.current?.closest<HTMLElement>("article.lesson");
    if (guided && article?.dataset.guided === "single" && idx + 1 < checks.length) {
      focusCard(idx + 1);
      return;
    }
    const next = sectionRef.current?.querySelectorAll<HTMLElement>(".check-card")[idx + 1];
    if (next) {
      (next.querySelector<HTMLElement>(FOCUSABLE) ?? next).focus();
      return;
    }
    if (guided && article && !article.hasAttribute("data-lsteps-sequential")) article.dispatchEvent(new Event("syw:show-recap"));
    else {
      // Inside LessonSteps the takeaway sits on the Recap step: open it first.
      document.dispatchEvent(new CustomEvent("syw:reveal", { detail: { id: `takeaway-${lessonId}` } }));
      document.getElementById(`takeaway-${lessonId}`)?.focus();
    }
  };

  return (
    <section ref={sectionRef} aria-label="Checks" id={lessonId === "t1-tool-guide" ? "matchmaker" : undefined} tabIndex={-1} className="lesson-checks" data-complete={allDone || undefined}>
      {checks.map((check, idx) => (
        <CheckCard
          key={check.id}
          index={idx}
          total={checks.length}
          state={states[idx]!}
          visible={guided ? idx === shown : states[idx] === "current"}
          check={check}
          lessonId={lessonId}
          sources={check.sources.flatMap((id) => (sources[id] ? [sources[id]] : []))}
          reteachOnWrong={guided}
          onDone={() => markDone(check.id, idx)}
          onNext={() => goToStep(idx)}
          nextLabel={idx + 1 < checks.length ? `Go to check ${idx + 2}` : "See the recap"}
          navigation={guided && (idx > 0 || (answered.has(check.id) && !completedLocally[check.id])) && <div className="check-card__navigation">
            {idx > 0 && <button type="button" className="check-card__previous" onClick={() => focusCard(idx - 1)}>Previous check</button>}
            {answered.has(check.id) && !completedLocally[check.id] && <button type="button" className="button" onClick={() => goToStep(idx)}>
              {idx + 1 < checks.length ? "Next check" : "See the recap"}
            </button>}
          </div>}
        />
      ))}
      {guided && checks.length === 0 && <button type="button" className="button" data-variant="primary" onClick={() => goToStep(-1)}>See the recap</button>}
    </section>
  );
}

function CheckCard({
  index,
  total,
  state,
  visible,
  navigation,
  ...props
}: Omit<SingleCheckProps, "cardRef"> & { index: number; total: number; state: StepState; visible: boolean; navigation?: ReactNode }) {
  const cardRef = useRef<HTMLDivElement>(null);
  return (
    <div ref={cardRef} id={props.check.id} className="check-card lesson-step" data-step={state} data-check-visible={visible} aria-current={visible ? "step" : undefined} tabIndex={-1}>
      <p className="check-card__kicker">
        Check {index + 1} of {total}
        {state === "done" && " · Answered"}
      </p>
      <CheckBody {...props} cardRef={cardRef} />
      {navigation}
    </div>
  );
}

export interface SingleCheckProps {
  check: Check;
  lessonId: string;
  sources: CheckSource[];
  onDone: () => void;
  onNext: () => void;
  nextLabel: string;
  reteachOnWrong?: boolean;
  /** The card element, for one-key answers. */
  cardRef: RefObject<HTMLDivElement | null>;
}

/** One check's body. Mixed Practice renders it inside a `PracticeMode` provider. */
export function CheckBody(props: SingleCheckProps) {
  const { check } = props;
  if (check.type === "ruling") return <EthicsRulingCheck {...props} />;
  if (check.type === "sort") return <SortCheck {...props} />;
  if (check.type === "tap-to-mark") return <TapToMarkCheck {...props} />;
  if (check.type === "spot-the-misconception") return <SpotMisconceptionCheck {...props} />;
  return <MultipleChoiceCheck {...props} />;
}

interface KeyHandlers {
  options: number;
  revealed: boolean;
  onPick: (index: number) => void;
  onSubmit: () => void;
  onNext: () => void;
}

/** One-key answers for the check whose card has focus (answer-keys.ts). */
function useAnswerKeys(cardRef: RefObject<HTMLElement | null>, handlers: KeyHandlers) {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const onKey = (event: KeyboardEvent) => {
      const h = latest.current;
      const target = event.target instanceof HTMLElement ? event.target : null;
      const action = answerKey(event.key, {
        options: h.options,
        revealed: h.revealed,
        target: target && {
          tagName: target.tagName,
          isContentEditable: target.isContentEditable,
          type: target instanceof HTMLInputElement ? target.type : undefined,
        },
        modified: event.ctrlKey || event.metaKey || event.altKey,
      });
      if (!action) return;
      event.preventDefault();
      if (action.kind === "pick") h.onPick(action.index);
      else if (action.kind === "submit") h.onSubmit();
      else h.onNext();
    };
    card.addEventListener("keydown", onKey);
    return () => card.removeEventListener("keydown", onKey);
  }, [cardRef]);
}

/** Records a factual answer once and returns when it was recorded. */
function recordFactual(check: Check, lessonId: string, correct: boolean, choice?: number): number {
  const at = Date.now();
  getClientStore().record({
    type: "check.answered",
    at,
    lessonId,
    checkId: check.id,
    correct,
    // The option picked lets the engine name a tagged misconception.
    ...(choice === undefined ? {} : { choice }),
  });
  return at;
}

/** Lesson answers record `check.answered`; inside a practice round the round records them. */
function useRecordFactual(): typeof recordFactual {
  const practice = usePracticeMode();
  return practice ? practice.record : recordFactual;
}

function KeyHint({ options, verb = "choose" }: { options: number; verb?: string }) {
  return (
    <p className="check-card__keys">
      Press <kbd>1</kbd> to <kbd>{options}</kbd> to {verb}. Press <kbd>Enter</kbd> to check.
    </p>
  );
}

function SubmitBar({
  revealed,
  answerReady,
  submit,
}: {
  revealed: boolean;
  answerReady: boolean;
  submit: () => void;
}) {
  if (revealed) return null;
  return (
    <CheckBar active>
      <CheckAnswerButton onClick={submit} hint={!answerReady ? "Finish choosing your answer first" : undefined} />
    </CheckBar>
  );
}

function MultipleChoiceCheck({ check, lessonId, sources, onDone, onNext, nextLabel, cardRef, reteachOnWrong }: SingleCheckProps) {
  const record = useRecordFactual();
  const payload = check.payload as { options: string[]; answer: number };
  const [choice, setChoice] = useState<number | null>(null);
  const [answeredAt, setAnsweredAt] = useState<number | null>(null);
  const revealed = answeredAt !== null;

  const canAnswer = choice !== null;
  const correct = choice === payload.answer;

  const practice = usePracticeMode();
  const [tries, setTries] = useState(0);
  const [gaveUp, setGaveUp] = useState(false);
  // A wrong answer branches: try again or see the answer. Everything shows once it's right or shown.
  const full = correct || gaveUp;
  const submit = () => {
    if (!canAnswer || revealed) return;
    setAnsweredAt(record(check, lessonId, correct, choice ?? undefined));
    onDone();
  };
  const retry = () => {
    setChoice(null);
    setAnsweredAt(null);
    setTries((n) => n + 1);
    cardRef.current?.focus({ preventScroll: true });
  };
  useAnswerKeys(cardRef, { options: payload.options.length, revealed, onPick: (i) => !revealed && setChoice(i), onSubmit: submit, onNext: full ? onNext : retry });

  return (
    <div>
      <p className="check-card__prompt">{check.prompt}</p>
      {tries > 0 && !revealed && (
        <p className="check-card__retry">
          {practice ? "Pick again. Your practice record keeps your first try." : "Pick again. Only your first answer earns XP."}
        </p>
      )}
      <KeyHint options={payload.options.length} />
      <fieldset className="mc-list" disabled={revealed}>
        <legend className="visually-hidden">Your answer</legend>
        {payload.options.map((option, i) => (
          <label key={option} className="mc-option" data-result={revealed ? (i === payload.answer && full ? "correct" : i === choice && i !== payload.answer ? "wrong" : undefined) : undefined}>
            <input type="radio" name={`mc-${check.id}`} checked={choice === i} onChange={() => setChoice(i)} />
            <span className="mc-option__key mono" aria-hidden="true">
              {i + 1}
            </span>
            <span>{option}</span>
            {revealed && full && i === payload.answer && <span className="status" data-status="ok">Answer</span>}
            {revealed && i === choice && i !== payload.answer && <span className="status" data-status="bad">Your pick</span>}
          </label>
        ))}
      </fieldset>
      <SubmitBar revealed={revealed} answerReady={canAnswer} submit={submit} />
      {answeredAt !== null && (
        <FactualReveal
          check={check}
          correct={correct}
          answer={payload.options[payload.answer]}
          sources={sources}
          answeredAt={answeredAt}
          onNext={onNext}
          nextLabel={nextLabel}
          onRetry={correct || gaveUp ? undefined : retry}
          onShowAnswer={full ? undefined : () => setGaveUp(true)}
          retried={tries > 0}
          reteachOnWrong={reteachOnWrong}
        />
      )}
    </div>
  );
}

function SortCheck({ check, lessonId, sources, onDone, onNext, nextLabel, cardRef }: SingleCheckProps) {
  const record = useRecordFactual();
  const payload = check.payload as { bins: string[]; items: Array<{ label: string; bin: number }> };
  const [selectedItem, setSelectedItem] = useState<number>(0);
  const [assignments, setAssignments] = useState<Record<number, number>>({});
  const [answeredAt, setAnsweredAt] = useState<number | null>(null);
  const revealed = answeredAt !== null;

  const allPlaced = payload.items.every((_, idx) => assignments[idx] !== undefined);
  const canAnswer = allPlaced;
  const correct = allPlaced && payload.items.every((item, idx) => assignments[idx] === item.bin);

  const assignToBin = (binIdx: number) => {
    if (revealed) return;
    const next = { ...assignments, [selectedItem]: binIdx };
    setAssignments(next);
    const after = payload.items.findIndex((_, i) => i > selectedItem && next[i] === undefined);
    const any = payload.items.findIndex((_, i) => next[i] === undefined);
    if (after >= 0) setSelectedItem(after);
    else if (any >= 0) setSelectedItem(any);
  };

  const submit = () => {
    if (!canAnswer || revealed) return;
    setAnsweredAt(record(check, lessonId, correct));
    onDone();
  };
  // Number keys put the selected item in that bin.
  useAnswerKeys(cardRef, { options: payload.bins.length, revealed, onPick: assignToBin, onSubmit: submit, onNext });

  return (
    <div>
      <p className="check-card__prompt">{check.prompt}</p>
      <p className="check-card__hint">Tap an item, then tap the bin it belongs in.</p>
      <KeyHint options={payload.bins.length} verb="put the selected item in a bin" />
      <ul className="sort-items">
        {payload.items.map((item, idx) => {
          const placedBin = assignments[idx];
          const isSelected = !revealed && selectedItem === idx;
          const right = placedBin === item.bin;
          return (
            <li key={item.label}>
              <button type="button" className="sort-item-btn" aria-pressed={isSelected} disabled={revealed} onClick={() => setSelectedItem(idx)}>
                <span>{item.label}</span>
                <span className="sort-item-btn__tag mono">
                  {revealed ? (
                    <span className="status" data-status={right ? "ok" : "bad"}>
                      {right ? "✓" : "✗"} {payload.bins[item.bin]}
                    </span>
                  ) : placedBin !== undefined ? (
                    payload.bins[placedBin]
                  ) : (
                    "not placed"
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="sort-bins" role="group" aria-label="Bins">
        {payload.bins.map((bin, bIdx) => (
          <button key={bin} type="button" className="button" disabled={revealed} onClick={() => assignToBin(bIdx)}>
            <span className="mono" aria-hidden="true">
              {bIdx + 1}
            </span>{" "}
            Put in {bin}
          </button>
        ))}
      </div>
      <SubmitBar revealed={revealed} answerReady={canAnswer} submit={submit} />
      {answeredAt !== null && (
        <FactualReveal
          check={check}
          correct={correct}
          answer={
            <ul className="check-reveal__answers">
              {payload.items.map((item) => (
                <li key={item.label}>
                  {item.label} belongs in <strong>{payload.bins[item.bin]}</strong>
                </li>
              ))}
            </ul>
          }
          sources={sources}
          answeredAt={answeredAt}
          onNext={onNext}
          nextLabel={nextLabel}
        />
      )}
    </div>
  );
}

function TapToMarkCheck({ check, lessonId, sources, onDone, onNext, nextLabel, cardRef }: SingleCheckProps) {
  const record = useRecordFactual();
  const payload = check.payload as { segments: string[]; answer: number[] };
  const [selected, setSelected] = useState<number[]>([]);
  const [answeredAt, setAnsweredAt] = useState<number | null>(null);
  const revealed = answeredAt !== null;

  const toggle = (idx: number) => {
    if (revealed) return;
    setSelected((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };
  const canAnswer = selected.length > 0;
  const answerSet = new Set(payload.answer);
  const correct = selected.length === answerSet.size && selected.every((v) => answerSet.has(v));

  const submit = () => {
    if (!canAnswer || revealed) return;
    setAnsweredAt(record(check, lessonId, correct));
    onDone();
  };
  useAnswerKeys(cardRef, { options: payload.segments.length, revealed, onPick: toggle, onSubmit: submit, onNext });

  return (
    <div>
      <p className="check-card__prompt">{check.prompt}</p>
      <KeyHint options={payload.segments.length} verb="mark" />
      <div className="segment-list">
        {payload.segments.map((seg, i) => (
          <button key={seg} type="button" className="segment-btn" aria-pressed={selected.includes(i)} disabled={revealed} onClick={() => toggle(i)}>
            {revealed && answerSet.has(i) && <span className="status" data-status="ok">✓</span>} {seg}
          </button>
        ))}
      </div>
      <SubmitBar revealed={revealed} answerReady={canAnswer} submit={submit} />
      {answeredAt !== null && (
        <FactualReveal
          check={check}
          correct={correct}
          answer={payload.answer.map((i) => payload.segments[i]).join(" · ")}
          sources={sources}
          answeredAt={answeredAt}
          onNext={onNext}
          nextLabel={nextLabel}
        />
      )}
    </div>
  );
}

function SpotMisconceptionCheck({ check, lessonId, sources, onDone, onNext, nextLabel, cardRef }: SingleCheckProps) {
  const record = useRecordFactual();
  const payload = check.payload as z.infer<typeof SpotTheMisconceptionPayload>;
  const [picked, setPicked] = useState<number | null>(null);
  const [answeredAt, setAnsweredAt] = useState<number | null>(null);
  const revealed = answeredAt !== null;

  const canAnswer = picked !== null;
  const correct = picked === payload.wrong;

  const submit = () => {
    if (!canAnswer || revealed) return;
    setAnsweredAt(record(check, lessonId, correct));
    onDone();
  };
  useAnswerKeys(cardRef, { options: payload.segments.length, revealed, onPick: (i) => !revealed && setPicked(i), onSubmit: submit, onNext });

  return (
    <div>
      <p className="check-card__prompt">{check.prompt}</p>
      <KeyHint options={payload.segments.length} />
      <fieldset className="mc-list" disabled={revealed}>
        <legend className="visually-hidden">Choose the mistaken sentence</legend>
        {payload.segments.map((seg, i) => (
          <label key={seg} className="mc-option" data-result={revealed ? (i === payload.wrong ? "correct" : i === picked ? "wrong" : undefined) : undefined}>
            <input type="radio" name={`misconception-${check.id}`} checked={picked === i} onChange={() => setPicked(i)} />
            <span className="mc-option__key mono" aria-hidden="true">{i + 1}</span>
            <span>{seg}</span>
            {revealed && i === payload.wrong && <span className="status" data-status="ok">Mistaken</span>}
            {revealed && i === picked && i !== payload.wrong && <span className="status" data-status="bad">Your pick</span>}
          </label>
        ))}
      </fieldset>
      <SubmitBar revealed={revealed} answerReady={canAnswer} submit={submit} />
      {answeredAt !== null && (
        <FactualReveal
          check={check}
          correct={correct}
          answer={
            <>
              "{payload.segments[payload.wrong]}" <span className="check-reveal__fix">Corrected: {payload.fix}</span>
            </>
          }
          sources={sources}
          answeredAt={answeredAt}
          onNext={onNext}
          nextLabel={nextLabel}
        />
      )}
    </div>
  );
}

function EthicsRulingCheck({ check, lessonId, sources, onDone, onNext, nextLabel, cardRef }: SingleCheckProps) {
  const payload = check.payload as { options: string[]; newEvidence?: string };
  const availableLenses = check.lenses ?? ["benefits-costs", "disclosure", "verification"];

  const [initialCall, setInitialCall] = useState<string | null>(null);
  const [showNewEvidence, setShowNewEvidence] = useState(false);
  const [finalCall, setFinalCall] = useState<string | null>(null);
  const [lensesPicked, setLensesPicked] = useState<Lens[]>([]);
  const [ruledAt, setRuledAt] = useState<number | null>(null);
  const newEvidence = useRef<HTMLDivElement>(null);
  const revealed = ruledAt !== null;

  const toggleLens = (lens: Lens) => {
    if (revealed) return;
    setLensesPicked((prev) => (prev.includes(lens) ? prev.filter((l) => l !== lens) : [...prev, lens]));
  };

  const effectiveFinal = payload.newEvidence ? finalCall : initialCall;
  const readyForSubmit =
    initialCall !== null && lensesPicked.length > 0 && (!payload.newEvidence || (showNewEvidence && effectiveFinal !== null));

  const revealEvidence = () => {
    if (initialCall === null) return;
    setShowNewEvidence(true);
    setFinalCall(initialCall);
    requestAnimationFrame(() => newEvidence.current?.focus());
  };

  const submitRuling = () => {
    if (!readyForSubmit || !initialCall || !effectiveFinal || revealed) return;
    const at = Date.now();
    getClientStore().record({
      type: "ethics.ruling",
      at,
      lessonId,
      checkId: check.id,
      lenses: lensesPicked,
      initialCall,
      finalCall: effectiveFinal,
    });
    setRuledAt(at);
    onDone();
  };

  useAnswerKeys(cardRef, {
    options: payload.options.length,
    revealed,
    onPick: (i) => {
      const opt = payload.options[i];
      if (!opt || revealed) return;
      if (showNewEvidence) setFinalCall(opt);
      else setInitialCall(opt);
    },
    // Enter moves the case along: first to the new evidence, then to the outcome.
    onSubmit: () => (payload.newEvidence && !showNewEvidence ? revealEvidence() : submitRuling()),
    onNext,
  });

  return (
    <div>
      <p className="check-card__prompt">{check.prompt}</p>
      <KeyHint options={payload.options.length} verb="make your ruling" />
      <fieldset className="mc-list" disabled={revealed || showNewEvidence}>
        <legend className="check-card__sub">Your call</legend>
        {payload.options.map((opt, i) => (
          <label key={opt} className="mc-option">
            <input
              type="radio"
              name={`ethics-init-${check.id}`}
              checked={initialCall === opt}
              onChange={() => {
                setInitialCall(opt);
                if (!payload.newEvidence) setFinalCall(opt);
              }}
            />
            <span className="mc-option__key mono" aria-hidden="true">
              {i + 1}
            </span>
            <span>{opt}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="lens-list" disabled={revealed}>
        <legend className="check-card__sub">Which factors matter here? Pick one or more.</legend>
        {availableLenses.map((lens) => (
          <label key={lens} className="lens-chip">
            <input type="checkbox" checked={lensesPicked.includes(lens)} onChange={() => toggleLens(lens)} />
            <span>{LENS_LABELS[lens]}</span>
          </label>
        ))}
      </fieldset>

      {payload.newEvidence && !showNewEvidence && (
        <div className="check-card__actions">
          <button type="button" className="button" data-variant="primary" disabled={initialCall === null} onClick={revealEvidence}>
            Reveal new evidence
          </button>
        </div>
      )}

      {payload.newEvidence && showNewEvidence && (
        <div className="new-evidence" ref={newEvidence} tabIndex={-1}>
          <p className="new-evidence__text">
            <strong>New evidence.</strong> {payload.newEvidence}
          </p>
          <fieldset className="mc-list" disabled={revealed}>
            <legend className="check-card__sub">Keep or change your ruling</legend>
            {payload.options.map((opt, i) => (
              <label key={opt} className="mc-option">
                <input type="radio" name={`ethics-final-${check.id}`} checked={finalCall === opt} onChange={() => setFinalCall(opt)} />
                <span className="mc-option__key mono" aria-hidden="true">
                  {i + 1}
                </span>
                <span>{opt}</span>
              </label>
            ))}
          </fieldset>
        </div>
      )}

      {!revealed && (!payload.newEvidence || showNewEvidence) && (
        <div className="check-card__actions">
          <button type="button" className="button" data-variant="primary" disabled={!readyForSubmit} onClick={submitRuling}>
            See the real outcome
          </button>
        </div>
      )}

      {ruledAt !== null && initialCall !== null && effectiveFinal !== null && (
        <EthicsReveal
          check={check}
          initialCall={initialCall}
          finalCall={effectiveFinal}
          sources={sources}
          ruledAt={ruledAt}
          onNext={onNext}
          nextLabel={nextLabel}
        />
      )}
    </div>
  );
}

/** Focuses a reveal when it appears, so keyboard users land on it and `Enter` continues. */
function useFocusOnMount(): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const reveal = ref.current;
    if (!reveal) return;
    if (reveal.closest("[data-fundamentals-lesson]")) {
      reveal.focus({ preventScroll: true });
      reveal.scrollIntoView({ block: "nearest" });
    } else {
      reveal.focus();
    }
  }, []);
  return ref;
}

function SourceLine({ sources }: { sources: CheckSource[] }) {
  if (sources.length === 0) return null;
  return (
    <p className="check-reveal__source">
      <strong>{sources.length === 1 ? "Source" : "Sources"}:</strong>{" "}
      {sources.map((s, i) => (
        <span key={s.id}>
          {i > 0 && "; "}
          <a href={`/references/#${s.id}`}>{s.cite}</a>, <cite>{s.title}</cite>
        </span>
      ))}
    </p>
  );
}

function NextButton({ onNext, label }: { onNext: () => void; label: string }) {
  const practice = usePracticeMode();
  return (
    <button type="button" className="button check-reveal__next" data-variant={practice ? undefined : "primary"} onClick={onNext}>
      {label} <span aria-hidden="true">→</span>
    </button>
  );
}

function XpAward({ amount }: { amount: number }) {
  return amount > 0 ? <span className="check-reveal__xp">+{amount} XP</span> : "No XP this time. You earn XP for a correct first answer.";
}

export function FactualReveal({
  check,
  correct,
  answer,
  sources,
  answeredAt,
  onNext,
  nextLabel,
  onRetry,
  onShowAnswer,
  retried = false,
  reteachOnWrong = false,
}: {
  /** Offered after a wrong answer: answer again without XP. */
  onRetry?: () => void;
  /** With onRetry: the answer and why stay hidden until the learner asks. */
  onShowAnswer?: () => void;
  /** This reveal follows a second try. */
  retried?: boolean;
  reteachOnWrong?: boolean;
  check: Check;
  correct: boolean;
  /** The right answer, shown whether or not the learner got it. */
  answer: ReactNode;
  sources: CheckSource[];
  answeredAt: number;
  onNext: () => void;
  nextLabel: string;
}) {
  const events = useMineProgressEvents();
  const practice = usePracticeMode();
  const summary = factualRevealSummary(events, check.id, answeredAt);
  const ref = useFocusOnMount();

  return (
    <div className="check-reveal" role="status" tabIndex={-1} ref={ref}>
      {onShowAnswer ? (
        <>
          <p><span className="status" data-status="bad">✗ Not quite</span> {reteachOnWrong ? "Try again, or see the answer." : "Try again, or see the answer and why."}</p>
          {reteachOnWrong && <p>{check.explanation}</p>}
          {reteachOnWrong && <SourceLine sources={sources} />}
        </>
      ) : (
        <>
          <div>
            <span className="status" data-status={correct ? "ok" : "bad"}>
              {correct ? (retried ? "✓ Right on the second try" : "✓ Right") : "✗ Not quite"}
            </span>{" "}
            Answer: {answer}
          </div>
          <p>
            {check.explanation}
          </p>
          <SourceLine sources={sources} />
        </>
      )}
      <p className="check-reveal__meta">
        {practice
          ? "Practice answers count toward this round."
          : summary.first
            ? <><XpAward amount={summary.xp} />{summary.streak && <> · Correct streak: <CountUp from={summary.streak - 1} to={summary.streak} /></>}</>
            : "No XP this time. Only your first answer to a check can earn XP."}
      </p>
      <div className="check-reveal__actions">
        {onRetry && (
          <button type="button" className="button" data-variant="primary" onClick={onRetry}>
            Try again
          </button>
        )}
        {onShowAnswer ? (
          <button type="button" className="button" onClick={() => {
            ref.current?.focus({ preventScroll: true });
            onShowAnswer();
          }}>
            Show the answer
          </button>
        ) : (
          <NextButton onNext={onNext} label={nextLabel} />
        )}
      </div>
    </div>
  );
}

export function EthicsReveal({
  check,
  initialCall,
  finalCall,
  sources,
  ruledAt,
  onNext,
  nextLabel,
}: {
  check: Check;
  initialCall: string;
  finalCall: string;
  sources: CheckSource[];
  ruledAt: number;
  onNext: () => void;
  nextLabel: string;
}) {
  const mine = useMineProgressEvents();
  const first = firstRulings(mine).find((r) => r.checkId === check.id);
  const isFirst = first?.at === ruledAt;
  const profile = ethicsProfile(mine);
  const ref = useFocusOnMount();

  return (
    <div className="check-reveal ethics-reveal" role="status" tabIndex={-1} ref={ref}>
      {initialCall !== finalCall && (
        <p className="check-reveal__shifted">
          After seeing new evidence, you changed your ruling from <em>{initialCall}</em> to <em>{finalCall}</em>.
        </p>
      )}
      <dl className="ethics-reveal__facts">
        <div>
          <dt>What happened</dt>
          <dd>{check.outcome}</dd>
        </div>
        <div>
          <dt>Strongest counter-argument</dt>
          <dd>{check.counterArgument}</dd>
        </div>
        <div>
          <dt>What to weigh</dt>
          <dd>{check.explanation}</dd>
        </div>
      </dl>
      <SourceLine sources={sources} />
      <div className="check-reveal__profile">
        <p className="ethics-reveal__profile-title">Your Ethics profile</p>
        <p>
          {isFirst
            ? `You considered these factors across ${profile.rulings} ${profile.rulings === 1 ? "ruling" : "rulings"}:`
            : "Only your first ruling in each case counts. Here are the factors you considered:"}
        </p>
        <ul className="check-reveal__lenses">
          {profile.lenses.map(({ lens, count }) => (
            <li key={lens}>
              {LENS_LABELS[lens]} <span className="check-reveal__count">{count}</span>
            </li>
          ))}
        </ul>
        <p>
          You changed your ruling in{" "}
          {profile.shifted} of {profile.rulings}{" "}
          {profile.rulings === 1 ? "ruling" : "rulings"}. There is no right answer here.
        </p>
      </div>
      <p className="check-reveal__meta">
        {isFirst ? <><XpAward amount={ETHICS_STEP_XP} /> · The same for any position</> : "You earn XP for a ruling once."}
      </p>
      <NextButton onNext={onNext} label={nextLabel} />
    </div>
  );
}
