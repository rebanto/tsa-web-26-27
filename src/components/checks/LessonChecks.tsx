/**
 * WP2.1 Real Check Engine (replaces CheckStub in LessonView).
 * Supports all 5 generic check types from src/checks/generic.ts:
 *   - multiple-choice (1-4 + Enter on desktop)
 *   - sort (tap item, tap bin — works one-handed at 360px)
 *   - tap-to-mark (tap text segment buttons)
 *   - spot-the-misconception (tap wrong segment; reveals fix)
 *   - ruling (Ethics: Five Lenses + optional newEvidence; never uses dial or ✓/✗)
 */
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Check } from "../../core/contracts/checks";
import { LENS_LABELS, type Confidence, type Lens, type Section } from "../../core/contracts/vocab";
import { scoreFactual } from "../../core/scoring";
import { getClientStore, useProgressEvents } from "../../core/client-store";
import { CheckBar } from "./CheckBar";
import { ConfidenceDial } from "./ConfidenceDial";

export interface LessonChecksProps {
  lessonId: string;
  section: Section;
  checks: Check[];
}

export function LessonChecks({ lessonId, section, checks }: LessonChecksProps) {
  // Answers always go into the learner's own profile, so completion is judged
  // there too, even while the labeled sample profile is on screen.
  const { store } = useProgressEvents();
  const events = store.mineEvents();
  const [completedLocally, setCompletedLocally] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const allDone =
      checks.length > 0 &&
      checks.every(
        (c) =>
          completedLocally[c.id] ||
          events.some(
            (e) =>
              (e.type === "check.answered" || e.type === "ethics.ruling") &&
              e.checkId === c.id,
          ),
      );
    const alreadyCompleted = events.some(
      (e) => e.type === "lesson.completed" && e.lessonId === lessonId,
    );
    if (allDone && !alreadyCompleted) {
      getClientStore().record({
        type: "lesson.completed",
        at: Date.now(),
        lessonId,
        section,
      });
    }
  }, [checks, completedLocally, events, lessonId, section]);

  const markDone = (checkId: string) => {
    setCompletedLocally((prev) => ({ ...prev, [checkId]: true }));
  };

  return (
    <section aria-label="Checks" className="lesson-checks">
      <h2>Check your understanding</h2>
      {checks.map((check, idx) => (
        <div key={check.id} className="check-card">
          <p className="check-card__kicker">
            Check {idx + 1} of {checks.length}
          </p>
          {check.type === "ruling" ? (
            <EthicsRulingCheck check={check} lessonId={lessonId} onDone={() => markDone(check.id)} />
          ) : check.type === "sort" ? (
            <SortCheck check={check} lessonId={lessonId} onDone={() => markDone(check.id)} />
          ) : check.type === "tap-to-mark" ? (
            <TapToMarkCheck check={check} lessonId={lessonId} onDone={() => markDone(check.id)} />
          ) : check.type === "spot-the-misconception" ? (
            <SpotMisconceptionCheck check={check} lessonId={lessonId} onDone={() => markDone(check.id)} />
          ) : (
            <MultipleChoiceCheck check={check} lessonId={lessonId} onDone={() => markDone(check.id)} />
          )}
        </div>
      ))}
    </section>
  );
}

interface SingleCheckProps {
  check: Check;
  lessonId: string;
  onDone: () => void;
}

function answerResult(revealed: boolean, correct: boolean, picked: boolean) {
  if (!revealed) return undefined;
  return correct ? "correct" : picked ? "wrong" : undefined;
}

interface FactualActionsProps {
  selected: boolean;
  ready: boolean;
  showConfidence: boolean;
  confidence: Confidence | null;
  setConfidence: (value: Confidence) => void;
  onSubmit: () => void;
  answerHint?: string;
}

function FactualActions({ selected, ready, showConfidence, confidence, setConfidence, onSubmit, answerHint }: FactualActionsProps) {
  return (
    <div className="check-actions-boundary">
      <CheckBar active docked={selected} hint={!ready ? (answerHint ?? (selected ? "Choose how sure you are" : "Pick an answer first")) : undefined}>
        {showConfidence && <ConfidenceDial value={confidence} onChange={setConfidence} />}
        <button type="button" className="button" data-variant="primary" disabled={!ready} onClick={onSubmit}>
          Check answer
        </button>
      </CheckBar>
    </div>
  );
}

function MultipleChoiceCheck({ check, lessonId, onDone }: SingleCheckProps) {
  const payload = check.payload as { options: string[]; answer: number };
  const [choice, setChoice] = useState<number | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [revealed, setRevealed] = useState(false);

  const canAnswer = choice !== null && (check.confidence !== true || confidence !== null);
  const correct = choice === payload.answer;

  const submit = () => {
    if (!canAnswer || revealed) return;
    setRevealed(true);
    getClientStore().record({
      type: "check.answered",
      at: Date.now(),
      lessonId,
      checkId: check.id,
      ...(check.confidence === true && confidence !== null ? { confidence } : {}),
      correct,
    });
    onDone();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (revealed) return;
    if (e.key >= "1" && e.key <= "4") {
      const idx = Number(e.key) - 1;
      if (idx < payload.options.length) setChoice(idx);
    } else if (e.key === "Enter" && canAnswer) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div>
      <p className="check-card__prompt">{check.prompt}</p>
      <fieldset className="mc-list" disabled={revealed}>
        <legend className="visually-hidden">Your answer</legend>
        {payload.options.map((option, i) => (
          <label key={option} className="mc-option" data-result={answerResult(revealed, i === payload.answer, i === choice)}>
            <input
              type="radio"
              name={`mc-${check.id}`}
              checked={choice === i}
              onChange={() => setChoice(i)}
              onKeyDown={handleKeyDown}
            />
            <span>{option}</span>
          </label>
        ))}
      </fieldset>
      {!revealed && <FactualActions selected={choice !== null} ready={canAnswer} showConfidence={check.confidence === true} confidence={confidence} setConfidence={setConfidence} onSubmit={submit} />}
      {revealed && (
        <FactualReveal
          correct={correct}
          explanation={check.explanation}
          earned={scoreFactual(correct)}
        />
      )}
    </div>
  );
}

function SortCheck({ check, lessonId, onDone }: SingleCheckProps) {
  const payload = check.payload as {
    bins: string[];
    items: Array<{ label: string; bin: number }>;
  };
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const [assignments, setAssignments] = useState<Record<number, number>>({});
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [revealed, setRevealed] = useState(false);

  const allPlaced = payload.items.every((_, idx) => assignments[idx] !== undefined);
  const canAnswer = allPlaced && (check.confidence !== true || confidence !== null);
  const correct =
    allPlaced && payload.items.every((item, idx) => assignments[idx] === item.bin);

  const assignToBin = (binIdx: number) => {
    if (revealed || selectedItem === null) return;
    const next = { ...assignments, [selectedItem]: binIdx };
    setAssignments(next);
    const nextUnassigned = payload.items.findIndex((_, i) => i > selectedItem && next[i] === undefined);
    if (nextUnassigned >= 0) {
      setSelectedItem(nextUnassigned);
    } else {
      const anyUnassigned = payload.items.findIndex((_, i) => next[i] === undefined);
      if (anyUnassigned >= 0) setSelectedItem(anyUnassigned);
    }
  };

  const submit = () => {
    if (!canAnswer || revealed) return;
    setRevealed(true);
    getClientStore().record({
      type: "check.answered",
      at: Date.now(),
      lessonId,
      checkId: check.id,
      ...(check.confidence === true && confidence !== null ? { confidence } : {}),
      correct,
    });
    onDone();
  };

  return (
    <div>
      <p className="check-card__prompt">{check.prompt}</p>
      <p className="check-card__hint">Tap an item, then tap the bucket it belongs in.</p>
      <ul className="sort-items">
        {payload.items.map((item, idx) => {
          const placedBin = assignments[idx];
          const isSelected = !revealed && selectedItem === idx;
          return (
            <li key={item.label}>
              <button
                type="button"
                className="sort-item-btn"
                data-result={answerResult(revealed, placedBin === item.bin, placedBin !== undefined)}
                aria-pressed={isSelected}
                disabled={revealed}
                onClick={() => setSelectedItem(idx)}
              >
                <span>{item.label}</span>
                {placedBin !== undefined && (
                  <span className="sort-item-btn__tag sort-item-btn__tag--assigned">
                    {payload.bins[placedBin]}
                    {revealed && placedBin !== item.bin && ` → ${payload.bins[item.bin]}`}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {!revealed && <div className="sort-bins" role="group" aria-label="Target buckets">
        {payload.bins.map((bin, bIdx) => (
          <button
            key={bin}
            type="button"
            className="button"
            disabled={selectedItem === null}
            onClick={() => assignToBin(bIdx)}
          >
            Put in {bin}
          </button>
        ))}
      </div>}
      {!revealed && (
        <FactualActions selected={allPlaced} ready={canAnswer} showConfidence={check.confidence === true} confidence={confidence} setConfidence={setConfidence} onSubmit={submit}
          answerHint={!allPlaced ? (selectedItem === null ? "Pick an answer first" : "Place every item first") : undefined} />
      )}
      {revealed && (
        <FactualReveal
          correct={correct}
          explanation={check.explanation}
          earned={scoreFactual(correct)}
        />
      )}
    </div>
  );
}

function TapToMarkCheck({ check, lessonId, onDone }: SingleCheckProps) {
  const payload = check.payload as { segments: string[]; answer: number[] };
  const [selected, setSelected] = useState<number[]>([]);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [revealed, setRevealed] = useState(false);

  const toggle = (idx: number) => {
    if (revealed) return;
    setSelected((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx],
    );
  };

  const canAnswer = selected.length > 0 && (check.confidence !== true || confidence !== null);
  const sortedSel = [...selected].sort((a, b) => a - b);
  const sortedAns = [...payload.answer].sort((a, b) => a - b);
  const correct =
    sortedSel.length === sortedAns.length &&
    sortedSel.every((v, i) => v === sortedAns[i]);

  const submit = () => {
    if (!canAnswer || revealed) return;
    setRevealed(true);
    getClientStore().record({
      type: "check.answered",
      at: Date.now(),
      lessonId,
      checkId: check.id,
      ...(check.confidence === true && confidence !== null ? { confidence } : {}),
      correct,
    });
    onDone();
  };

  return (
    <div>
      <p className="check-card__prompt">{check.prompt}</p>
      <div className="segment-list">
        {payload.segments.map((seg, i) => (
          <button
            key={seg}
            type="button"
            className="button segment-btn"
            data-result={answerResult(revealed, payload.answer.includes(i), selected.includes(i))}
            aria-pressed={selected.includes(i)}
            disabled={revealed}
            onClick={() => toggle(i)}
          >
            {seg}
          </button>
        ))}
      </div>
      {!revealed && <FactualActions selected={selected.length > 0} ready={canAnswer} showConfidence={check.confidence === true} confidence={confidence} setConfidence={setConfidence} onSubmit={submit} />}
      {revealed && (
        <FactualReveal
          correct={correct}
          explanation={check.explanation}
          earned={scoreFactual(correct)}
        />
      )}
    </div>
  );
}

function SpotMisconceptionCheck({ check, lessonId, onDone }: SingleCheckProps) {
  const payload = check.payload as {
    segments: string[];
    wrong: number;
    fix: string;
  };
  const [picked, setPicked] = useState<number | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [revealed, setRevealed] = useState(false);

  const canAnswer = picked !== null && (check.confidence !== true || confidence !== null);
  const correct = picked === payload.wrong;

  const submit = () => {
    if (!canAnswer || revealed) return;
    setRevealed(true);
    getClientStore().record({
      type: "check.answered",
      at: Date.now(),
      lessonId,
      checkId: check.id,
      ...(check.confidence === true && confidence !== null ? { confidence } : {}),
      correct,
    });
    onDone();
  };

  return (
    <div>
      <p className="check-card__prompt">{check.prompt}</p>
      <div className="segment-list">
        {payload.segments.map((seg, i) => (
          <button
            key={seg}
            type="button"
            className="button segment-btn"
            data-result={answerResult(revealed, i === payload.wrong, i === picked)}
            aria-pressed={picked === i}
            disabled={revealed}
            onClick={() => setPicked(i)}
          >
            {seg}
          </button>
        ))}
      </div>
      {!revealed && <FactualActions selected={picked !== null} ready={canAnswer} showConfidence={check.confidence === true} confidence={confidence} setConfidence={setConfidence} onSubmit={submit} />}
      {revealed && (
        <FactualReveal
          correct={correct}
          explanation={`${check.explanation} Correction: ${payload.fix}`}
          earned={scoreFactual(correct)}
        />
      )}
    </div>
  );
}

function EthicsRulingCheck({ check, lessonId, onDone }: SingleCheckProps) {
  const payload = check.payload as { options: string[]; newEvidence?: string };
  const availableLenses = check.lenses ?? ["benefits-costs", "disclosure", "verification"];

  const [initialCall, setInitialCall] = useState<string | null>(null);
  const [showNewEvidence, setShowNewEvidence] = useState(false);
  const [finalCall, setFinalCall] = useState<string | null>(null);
  const [lensesPicked, setLensesPicked] = useState<Lens[]>([]);
  const [revealed, setRevealed] = useState(false);
  const evidenceRef = useRef<HTMLParagraphElement>(null);
  const outcomeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (showNewEvidence) evidenceRef.current?.focus();
  }, [showNewEvidence]);
  useEffect(() => {
    if (revealed) outcomeRef.current?.focus();
  }, [revealed]);

  const toggleLens = (lens: Lens) => {
    if (revealed) return;
    setLensesPicked((prev) =>
      prev.includes(lens) ? prev.filter((l) => l !== lens) : [...prev, lens],
    );
  };

  const effectiveFinal = payload.newEvidence ? finalCall : initialCall;
  const readyForSubmit =
    initialCall !== null &&
    lensesPicked.length > 0 &&
    (!payload.newEvidence || (showNewEvidence && effectiveFinal !== null));

  const submitRuling = () => {
    if (!readyForSubmit || !initialCall || !effectiveFinal || revealed) return;
    setRevealed(true);
    getClientStore().record({
      type: "ethics.ruling",
      at: Date.now(),
      lessonId,
      checkId: check.id,
      lenses: lensesPicked,
      initialCall,
      finalCall: effectiveFinal,
    });
    onDone();
  };

  return (
    <div>
      <p className="check-card__prompt">{check.prompt}</p>
      <fieldset className="mc-list" disabled={revealed || showNewEvidence}>
        <legend className="check-card__sub">1. Your call</legend>
        {payload.options.map((opt) => (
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
            <span>{opt}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="lens-list" disabled={revealed}>
        <legend className="check-card__sub">2. Which Ethical Lenses matter most here?</legend>
        {availableLenses.map((lens) => (
          <label key={lens} className="lens-chip">
            <input
              type="checkbox"
              checked={lensesPicked.includes(lens)}
              onChange={() => toggleLens(lens)}
            />
            <span>{LENS_LABELS[lens]}</span>
          </label>
        ))}
      </fieldset>

      {payload.newEvidence && !showNewEvidence && (
        <div className="check-card__actions">
          <button
            type="button"
            className="button"
            data-variant="primary"
            disabled={initialCall === null}
            onClick={() => {
              setShowNewEvidence(true);
              setFinalCall(initialCall);
            }}
          >
            Reveal new evidence
          </button>
          {initialCall === null && <p className="small muted">Make your call first</p>}
        </div>
      )}

      {payload.newEvidence && showNewEvidence && (
        <div className="new-evidence">
          <p ref={evidenceRef} tabIndex={-1}>
            <strong>New evidence:</strong> {payload.newEvidence}
          </p>
          <fieldset className="mc-list" disabled={revealed}>
            <legend className="check-card__sub">3. Update your call (or keep it)</legend>
            {payload.options.map((opt) => (
              <label key={opt} className="mc-option">
                <input
                  type="radio"
                  name={`ethics-final-${check.id}`}
                  checked={finalCall === opt}
                  onChange={() => setFinalCall(opt)}
                />
                <span>{opt}</span>
              </label>
            ))}
          </fieldset>
        </div>
      )}

      {!revealed && (!payload.newEvidence || showNewEvidence) && <div className="check-card__actions">
        <button
          type="button"
          className="button"
          data-variant="primary"
          disabled={!readyForSubmit}
          onClick={submitRuling}
        >
          See real outcome
        </button>
        {!readyForSubmit && <p className="small muted">{initialCall === null ? (lensesPicked.length ? "Make your call first" : "Make your call and pick a lens first") : "Pick at least one lens first"}</p>}
      </div>}

      {revealed && (
        <div className="check-reveal" role="status" ref={outcomeRef} tabIndex={-1}>
          {initialCall !== effectiveFinal && (
            <p className="check-reveal__shifted">
              New evidence changed your call from <em>{initialCall}</em> to{" "}
              <em>{effectiveFinal}</em>.
            </p>
          )}
          <p>
            <strong>What happened:</strong> {check.outcome}
          </p>
          <p>
            <strong>Strongest counter-argument:</strong> {check.counterArgument}
          </p>
          <p>
            <strong>What to weigh:</strong> {check.explanation}
          </p>
        </div>
      )}
    </div>
  );
}

function FactualReveal({
  correct,
  explanation,
  earned,
}: {
  correct: boolean;
  explanation: string;
  earned: number;
}) {
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    resultRef.current?.focus();
  }, []);
  return (
    <div className="check-reveal" role="status" ref={resultRef} tabIndex={-1}>
      <p className="check-reveal__result">
        <span className="status" data-status={correct ? "ok" : "bad"}>
          {correct ? "✓ Right" : "✗ Not quite"}
        </span>
        <span className="check-reveal__xp">{earned} XP</span>
      </p>
      <p>{explanation}</p>
    </div>
  );
}
