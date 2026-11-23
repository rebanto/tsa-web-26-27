/**
 * WP2.1 Real implementations for the 6 shared figure compositions (360px first).
 * Replaces CompositionStub in LessonView while remaining usable on /dev/components/.
 */
import { useState } from "react";
import type { Composition } from "../../core/contracts/lesson";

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
            <li key={b.label} className="split-bar">
              <span className="split-bar__label">{b.label}</span>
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

function DragAThreshold({ config }: { config: Record<string, unknown> }) {
  const points = Array.isArray(config.points)
    ? (config.points as number[])
    : [15, 28, 42, 55, 70, 88];
  const [threshold, setThreshold] = useState<number>(50);
  const above = points.filter((p) => p >= threshold).length;

  return (
    <div className="comp-box">
      <label className="slider">
        <span>
          Decision threshold: <strong className="mono">{threshold}</strong>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
        />
      </label>
      <div className="comp-row">
        <button
          type="button"
          className="button"
          onClick={() => setThreshold((t) => Math.max(0, t - 5))}
        >
          −5
        </button>
        <button
          type="button"
          className="button"
          onClick={() => setThreshold((t) => Math.min(100, t + 5))}
        >
          +5
        </button>
        <span className="small muted">
          {above} of {points.length} examples pass threshold
        </span>
      </div>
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
    <div className="comp-box case-fold">
      <ol className="case-timeline">
        {steps.slice(0, visibleCount).map((s, idx) => (
          <li key={s.heading} className="case-timeline__item">
            <p className="case-timeline__step">Fact {idx + 1} of {steps.length}</p>
            <h2 className="case-timeline__heading">{s.heading}</h2>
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

interface ToolSpec {
  name: string;
  taskGroup: string;
  answerMethod: string;
  bestForSchool: string;
  freeTier: string;
  citations: string;
  privacyNote: string;
  checkedOn: string;
}

const TOOL_METHODS: Record<string, string> = {
  all: "All methods",
  "looks-up-with-citations": "Looks up and cites",
  generates: "Generates",
  calculates: "Calculates",
};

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
      <div className="comp-row tool-guide__filter" role="group" aria-label="Filter by how the tool gets answers">
        {methods.map((m) => (
          <button
            key={m}
            type="button"
            className="button"
            aria-pressed={filter === m}
            onClick={() => setFilter(m)}
          >
            {TOOL_METHODS[m] ?? m}
          </button>
        ))}
      </div>

      {/* Cards on phone (360px), structured table from 900px up */}
      <ul className="spec-cards">
        {shown.map((tool) => (
          <li key={tool.name} className="spec-card">
            <div className="spec-card__head">
              <h2>{tool.name}</h2>
              <span className="small muted">{TOOL_METHODS[tool.answerMethod] ?? tool.answerMethod}</span>
            </div>
            <dl className="spec-card__facts">
              <div><dt>School use</dt><dd>{tool.bestForSchool}</dd></div>
              <div><dt>Free tier</dt><dd>{tool.freeTier}</dd></div>
              <div><dt>Citations</dt><dd>{tool.citations}</dd></div>
              <div><dt>Privacy</dt><dd>{tool.privacyNote}</dd></div>
            </dl>
            <p className="spec-card__checked">Checked <time dateTime={tool.checkedOn}>{tool.checkedOn}</time></p>
          </li>
        ))}
      </ul>

      <div className="spec-table-wrap">
        <table className="table spec-table">
          <thead>
            <tr>
              <th scope="col">Tool</th>
              <th scope="col">How it answers</th>
              <th scope="col">Best school use</th>
              <th scope="col">Free tier &amp; citations</th>
              <th scope="col">Privacy &amp; date</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((tool) => (
              <tr key={tool.name}>
                <th scope="row">{tool.name}</th>
                <td>{TOOL_METHODS[tool.answerMethod] ?? tool.answerMethod}</td>
                <td>{tool.bestForSchool}</td>
                <td>
                  <p>{tool.freeTier}</p>
                  <p>{tool.citations}</p>
                </td>
                <td>
                  <p>{tool.privacyNote}</p>
                  <p className="spec-card__checked">Checked <time dateTime={tool.checkedOn}>{tool.checkedOn}</time></p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
