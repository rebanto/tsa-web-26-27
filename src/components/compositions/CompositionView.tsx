/**
 * WP2.1 The 6 shared figure compositions, built at 360px first. Every one works
 * by tap alone: nothing needs a drag, a hover or a keyboard (drag-a-threshold
 * also drags, with tap and step-button alternatives). All six are playable on
 * /dev/components/ in previews.
 */
import { useRef, useState, type PointerEvent } from "react";
import { clampThreshold, passing, thresholdAt, thresholdKey, THRESHOLD_MAX, THRESHOLD_MIN } from "./threshold";
import type { Composition } from "../../core/contracts/lesson";
import { ToolBrowser } from "../tools/ToolBrowser";
import type { ToolSpec } from "../../core/tool-catalog";

export interface CompositionViewProps {
  composition: Composition;
  config: Record<string, unknown>;
}

export function CompositionView({ composition, config }: CompositionViewProps) {
  switch (composition) {
    case "reveal-a-split":
      return <RevealASplit config={config} />;
    case "matched-pair":
      return <MatchedPair config={config} />;
    case "tap-to-mark":
      return <TapToMarkFigure config={config} />;
    case "drag-a-threshold":
      return <DragAThreshold config={config} />;
    case "case-fold":
      return <CaseFold config={config} />;
    case "annotated-specimen":
      return <AnnotatedSpecimen config={config} />;
  }
}

function RevealASplit({ config }: { config: Record<string, unknown> }) {
  const prompt =
    typeof config.prompt === "string"
      ? config.prompt
      : "Predict the top option, then reveal the full distribution.";
  const rawBars = Array.isArray(config.bars)
    ? (config.bars as Array<{ label: string; pct: number }>)
    : [
        { label: "Option A", pct: 62 },
        { label: "Option B", pct: 24 },
        { label: "Option C", pct: 14 },
      ];
  const [guess, setGuess] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="comp-box">
      <p className="comp-box__lead">{prompt}</p>
      <div className="comp-row" role="group" aria-label="Guess before revealing">
        {rawBars.map((b) => (
          <button
            key={b.label}
            type="button"
            className="button"
            aria-pressed={guess === b.label}
            disabled={revealed}
            onClick={() => setGuess(b.label)}
          >
            {b.label}
          </button>
        ))}
        <button
          type="button"
          className="button"
          data-variant="primary"
          disabled={!guess || revealed}
          onClick={() => setRevealed(true)}
        >
          Reveal split
        </button>
      </div>
      {revealed && (
        <ul className="split-bars">
          {rawBars.map((b) => (
            <li key={b.label} className="split-bar" data-guess={guess === b.label || undefined}>
              <span className="split-bar__label">
                {b.label}
                {guess === b.label && <span className="visually-hidden"> (your guess)</span>}
              </span>
              <span className="split-bar__track" aria-hidden="true">
                <span className="split-bar__fill" style={{ width: `${b.pct}%` }} />
              </span>
              <span className="mono">{b.pct}%</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MatchedPair({ config }: { config: Record<string, unknown> }) {
  const leftTitle = typeof config.leftTitle === "string" ? config.leftTitle : "Version A";
  const rightTitle = typeof config.rightTitle === "string" ? config.rightTitle : "Version B";
  const leftBody =
    typeof config.leftBody === "string" ? config.leftBody : "Baseline example.";
  const rightBody =
    typeof config.rightBody === "string" ? config.rightBody : "Improved example.";
  const [active, setActive] = useState<"left" | "right">("left");

  return (
    <div className="comp-box">
      <div className="pair-toggle">
        <button
          type="button"
          className="button"
          aria-pressed={active === "left"}
          onClick={() => setActive("left")}
        >
          {leftTitle}
        </button>
        <button
          type="button"
          className="button"
          aria-pressed={active === "right"}
          onClick={() => setActive("right")}
        >
          {rightTitle}
        </button>
      </div>
      <div className="pair-grid">
        <div className={`pair-card ${active === "left" ? "is-active" : ""}`}>
          <h4>{leftTitle}</h4>
          <p>{leftBody}</p>
        </div>
        <div className={`pair-card ${active === "right" ? "is-active" : ""}`}>
          <h4>{rightTitle}</h4>
          <p>{rightBody}</p>
        </div>
      </div>
    </div>
  );
}

function TapToMarkFigure({ config }: { config: Record<string, unknown> }) {
  const rawItems = Array.isArray(config.items)
    ? config.items.map((x) => (typeof x === "string" ? x : String(x)))
    : ["Sample item A", "Sample item B"];
  const [marked, setMarked] = useState<number[]>([]);

  const toggle = (idx: number) => {
    setMarked((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx],
    );
  };

  return (
    <div className="comp-box">
      <p className="comp-box__lead">Tap items to mark or group them.</p>
      <div className="comp-row">
        {rawItems.map((item, idx) => (
          <button
            key={item}
            type="button"
            className="segment-btn"
            aria-pressed={marked.includes(idx)}
            onClick={() => toggle(idx)}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Move a line and watch which points pass. Drag the line (mouse or touch), or
 * tap anywhere on the strip to put it there, or use the ±5 buttons, or the
 * arrow keys on the focused strip. `touch-action: pan-y` keeps a vertical
 * swipe scrolling the page instead of fighting the drag.
 */
function DragAThreshold({ config }: { config: Record<string, unknown> }) {
  const points = Array.isArray(config.points)
    ? (config.points as number[]).map(clampThreshold)
    : [15, 28, 42, 55, 70, 88];
  const label = typeof config.label === "string" ? config.label : "Decision threshold";
  const [threshold, setThreshold] = useState<number>(
    typeof config.start === "number" ? clampThreshold(config.start) : 50,
  );
  const dragging = useRef(false);
  const above = passing(points, threshold);

  const moveTo = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setThreshold(thresholdAt(event.clientX, rect.left, rect.width));
  };

  return (
    <div className="comp-box">
      <p className="comp-box__lead">
        {label}: <strong className="mono">{threshold}</strong>
      </p>
      <div
        className="threshold"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={THRESHOLD_MIN}
        aria-valuemax={THRESHOLD_MAX}
        aria-valuenow={threshold}
        aria-valuetext={`${threshold}: ${above} of ${points.length} pass`}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          moveTo(e);
        }}
        onPointerMove={(e) => dragging.current && moveTo(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        onKeyDown={(e) => {
          const next = thresholdKey(e.key, threshold);
          if (next === null) return;
          e.preventDefault();
          setThreshold(next);
        }}
      >
        {points.map((p, i) => (
          <span key={`${p}-${i}`} className="threshold__point" data-pass={p >= threshold || undefined} style={{ left: `${p}%` }} />
        ))}
        <span className="threshold__line" style={{ left: `${threshold}%` }} aria-hidden="true">
          <span className="threshold__handle" />
        </span>
      </div>
      <p className="threshold__axis" aria-hidden="true">
        <span>{THRESHOLD_MIN}</span>
        <span>{THRESHOLD_MAX}</span>
      </p>
      <div className="comp-row">
        <button type="button" className="button" onClick={() => setThreshold((t) => clampThreshold(t - 5))}>
          −5
        </button>
        <button type="button" className="button" onClick={() => setThreshold((t) => clampThreshold(t + 5))}>
          +5
        </button>
        <span className="mono" aria-live="polite">
          {above} of {points.length} pass
        </span>
      </div>
      <p className="check-card__hint">Drag the line, or tap where it should go.</p>
    </div>
  );
}

interface CaseStep {
  heading: string;
  fact: string;
}

function CaseFold({ config }: { config: Record<string, unknown> }) {
  const steps: CaseStep[] = Array.isArray(config.steps)
    ? (config.steps as CaseStep[])
    : [
        { heading: "Step 1", fact: "Initial claim is presented." },
        { heading: "Step 2", fact: "Additional context changes the picture." },
      ];
  const [visibleCount, setVisibleCount] = useState(1);

  return (
    <div className="comp-box">
      <ol className="case-timeline">
        {steps.slice(0, visibleCount).map((s, idx) => (
          <li key={s.heading} className="case-timeline__item">
            <p className="case-timeline__step mono">
              Fact {idx + 1} of {steps.length} · {s.heading}
            </p>
            <p>{s.fact}</p>
          </li>
        ))}
      </ol>
      {visibleCount < steps.length && (
        <button
          type="button"
          className="button"
          data-variant="primary"
          onClick={() => setVisibleCount((c) => Math.min(steps.length, c + 1))}
        >
          Reveal next fact ({visibleCount}/{steps.length})
        </button>
      )}
    </div>
  );
}

const ANSWER_METHOD_LABELS: Record<string, string> = {
  "looks-up-with-citations": "Looks up and cites",
  generates: "Generates text",
  calculates: "Calculates",
};

function ToolSources({ sources }: { sources?: ToolSpec["sources"] }) {
  if (!sources) return null;
  return (
    <ul className="spec-sources" aria-label="Tool sources">
      {Object.entries(sources).map(([label, id]) => (
        <li key={id}><a href={`/references/#${id}`}>{label}</a></li>
      ))}
    </ul>
  );
}

function AnnotatedSpecimen({ config }: { config: Record<string, unknown> }) {
  const specs = Array.isArray(config.specs) ? (config.specs as ToolSpec[]) : null;
  const [filter, setFilter] = useState<string>("all");

  if (!specs) {
    return (
      <div className="comp-box">
        <p className="comp-box__lead">
          {typeof config.sample === "string"
            ? config.sample
            : "Annotated specimen ready for lesson data."}
        </p>
      </div>
    );
  }

  const methods = ["all", ...Array.from(new Set(specs.map((s) => s.answerMethod)))];
  const shown = filter === "all" ? specs : specs.filter((s) => s.answerMethod === filter);

  return (
    <div className="comp-box tool-guide">
      <ToolBrowser specs={specs} />
      <details className="how">
      <summary className="how__summary">Compare the specification table</summary>
      <div className="comp-row" role="group" aria-label="Filter by how the tool gets answers">
        {methods.map((m) => (
          <button
            key={m}
            type="button"
            className="button"
            aria-pressed={filter === m}
            onClick={() => setFilter(m)}
          >
            {m === "all" ? "All methods" : ANSWER_METHOD_LABELS[m] ?? m}
          </button>
        ))}
      </div>

      {/* Cards on phone (360px), structured table from 900px up */}
      <ul className="spec-cards">
        {shown.map((tool) => (
          <li key={tool.name} className="spec-card">
            <div className="spec-card__head">
              <strong>{tool.name}</strong>
              <span className="mono">{ANSWER_METHOD_LABELS[tool.answerMethod] ?? tool.answerMethod}</span>
            </div>
            <p>
              <strong>School use:</strong> {tool.bestForSchool}
            </p>
            <p>
              <strong>Free tier:</strong> {tool.freeTier}
            </p>
            <p>
              <strong>How to check:</strong> {tool.citations}
            </p>
            <p>
              <strong>Privacy:</strong> {tool.privacyNote}
            </p>
            <p className="mono spec-card__checked">Checked on {tool.checkedOn}</p>
            <ToolSources sources={tool.sources} />
          </li>
        ))}
      </ul>

      <div className="spec-table-wrap">
        <table className="spec-table">
          <thead>
            <tr>
              <th scope="col">Tool</th>
              <th scope="col">How it answers</th>
              <th scope="col">Best school use</th>
              <th scope="col">Cost &amp; how to check</th>
              <th scope="col">Privacy &amp; date</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((tool) => (
              <tr key={tool.name}>
                <th scope="row">{tool.name}</th>
                <td className="mono">{ANSWER_METHOD_LABELS[tool.answerMethod] ?? tool.answerMethod}</td>
                <td>{tool.bestForSchool}</td>
                <td>
                  {tool.freeTier} — {tool.citations}
                </td>
                <td>
                  {tool.privacyNote}{" "}
                  <span className="mono">(Checked {tool.checkedOn})</span>
                  <ToolSources sources={tool.sources} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </details>
    </div>
  );
}
